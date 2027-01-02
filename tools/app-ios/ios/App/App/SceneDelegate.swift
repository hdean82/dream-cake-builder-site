import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = StudioViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
        connectionOptions.urlContexts.forEach { invite($0.url) }
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
        URLContexts.forEach { invite($0.url) }
    }

    /// dreamcakestudio://with/CODE, from the invite page on our website: the app opens designing for that baker.
    private func invite(_ url: URL) {
        guard url.scheme == "dreamcakestudio", url.host == "with" else { return }
        let code = url.lastPathComponent.uppercased()
        guard code.range(of: "^[A-Z0-9]{4,12}$", options: .regularExpression) != nil else { return }
        (window?.rootViewController as? StudioViewController)?.openInvite(code)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
