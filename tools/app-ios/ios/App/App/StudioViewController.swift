import UIKit
import WebKit
import Capacitor

/// The app's one screen: Capacitor's own, plus the Pantry below.
class StudioViewController: CAPBridgeViewController {
    override func webViewConfiguration(for instanceConfiguration: InstanceConfiguration) -> WKWebViewConfiguration {
        let made = super.webViewConfiguration(for: instanceConfiguration)
        let mine = PantryConfiguration()
        mine.websiteDataStore = made.websiteDataStore
        mine.allowsInlineMediaPlayback = true
        mine.suppressesIncrementalRendering = false
        mine.mediaTypesRequiringUserActionForPlayback = []
        mine.preferences = made.preferences
        mine.applicationNameForUserAgent = made.applicationNameForUserAgent
        mine.defaultWebpagePreferences = made.defaultWebpagePreferences
        return mine
    }

    override var preferredStatusBarStyle: UIStatusBarStyle { .darkContent }

    /// Hands a baker's code to the screens. On a cold start they may still be loading, so it asks again for up to 30 seconds.
    func openInvite(_ code: String, tries: Int = 60) {
        let again = { if tries > 0 { DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self.openInvite(code, tries: tries - 1) } } }
        guard let web = webView else { return again() }
        web.evaluateJavaScript("!!(window.DCSApp && DCSApp.invite && DCSApp.invite('\(code)'))") { done, _ in if (done as? Bool) != true { again() } }
    }
}

/// Puts the Pantry in front of Capacitor's own file server.
final class PantryConfiguration: WKWebViewConfiguration {
    override func setURLSchemeHandler(_ urlSchemeHandler: WKURLSchemeHandler?, forURLScheme urlScheme: String) {
        guard let handler = urlSchemeHandler else { return super.setURLSchemeHandler(nil, forURLScheme: urlScheme) }
        super.setURLSchemeHandler(Pantry(inner: handler), forURLScheme: urlScheme)
    }
}

/// The decoration library is far too big to ship inside the app. A 3D piece or picture that is not in the app comes from our own
/// website the first time it is used, and stays on the phone after that, so the cake still opens with no internet.
/// Only pictures, 3D pieces, sounds and fonts from /assets/ on our own site: never a script or a page.
final class Pantry: NSObject, WKURLSchemeHandler {
    private static let site = "https://www.dreamcakebuilder.com"
    private static let kinds: [String: String] = [
        "webp": "image/webp", "jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "svg": "image/svg+xml",
        "glb": "model/gltf-binary", "json": "application/json", "woff2": "font/woff2", "mp4": "video/mp4", "hdr": "application/octet-stream"
    ]
    private let inner: WKURLSchemeHandler
    private let shelf: URL
    private var jobs: [ObjectIdentifier: URLSessionDataTask] = [:]
    private let net: URLSession = {
        let c = URLSessionConfiguration.ephemeral
        c.timeoutIntervalForRequest = 30
        c.httpMaximumConnectionsPerHost = 6
        return URLSession(configuration: c)
    }()

    init(inner: WKURLSchemeHandler) {
        self.inner = inner
        shelf = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("pantry", isDirectory: true)
        super.init()
    }

    private func kind(_ url: URL) -> String? {
        let p = url.path
        guard p.hasPrefix("/assets/"), !p.split(separator: "/").contains(".."), let type = Pantry.kinds[url.pathExtension.lowercased()] else { return nil }
        let shipped = Bundle.main.bundleURL.appendingPathComponent("public" + p)
        return FileManager.default.fileExists(atPath: shipped.path) ? nil : type
    }

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, let type = kind(url) else { return inner.webView(webView, start: task) }
        // the ?v= number is part of the name, so a changed picture is fetched again
        let name = (url.path + (url.query.map { "_" + $0 } ?? "")).map { $0.isLetter || $0.isNumber || $0 == "." || $0 == "-" ? $0 : "_" }
        let file = shelf.appendingPathComponent(String(String(name).suffix(200)))
        if let data = try? Data(contentsOf: file, options: .mappedIfSafe), !data.isEmpty { return answer(task, url, type, data) }

        guard var from = URLComponents(string: Pantry.site) else { return task.didFailWithError(URLError(.badURL)) }
        from.path = url.path
        from.query = url.query
        guard let there = from.url else { return task.didFailWithError(URLError(.badURL)) }
        let id = ObjectIdentifier(task)
        let job = net.dataTask(with: there) { [weak self] data, response, error in
            let good = (response as? HTTPURLResponse)?.statusCode == 200
            if good, let data = data, let self = self {
                try? FileManager.default.createDirectory(at: self.shelf, withIntermediateDirectories: true)
                try? data.write(to: file, options: .atomic)
            }
            DispatchQueue.main.async {
                // gone from the list means the page stopped waiting, and answering then would crash
                guard let self = self, self.jobs.removeValue(forKey: id) != nil else { return }
                if good, let data = data { self.answer(task, url, type, data) } else { task.didFailWithError(error ?? URLError(.fileDoesNotExist)) }
            }
        }
        jobs[id] = job
        job.resume()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {
        guard let url = task.request.url, kind(url) != nil else { return inner.webView(webView, stop: task) }
        jobs.removeValue(forKey: ObjectIdentifier(task))?.cancel()
    }

    private func answer(_ task: WKURLSchemeTask, _ url: URL, _ type: String, _ data: Data) {
        let head = ["Content-Type": type, "Content-Length": String(data.count), "Cache-Control": "no-cache", "Access-Control-Allow-Origin": "*"]
        guard let r = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: head) else { return task.didFailWithError(URLError(.badServerResponse)) }
        task.didReceive(r)
        task.didReceive(data)
        task.didFinish()
    }
}
