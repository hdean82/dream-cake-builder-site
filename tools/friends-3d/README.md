# Friends' real 3D piping (Dec 20, 2026)

Blender scripts that render Piper, Dot, Rosie and Penny piping their own frosting.
Run with the pip `bpy` package (`pip install bpy`). The friends' .glb files use meshopt,
so decompress first: `npx gltf-transform copy assets/friends/3d/piper.glb piper_raw.glb`
(the scripts read `<name>_raw.glb` from /home/claude/piperanim; change the path if needed).

- scene3.py = Piper (star-tip swirl). `-- anim` renders the piping, `-- idle` the looping hop.
- scene4.py = `-- dot|rosie|penny anim|idle` (Dot's dot, Rosie's rose, Penny's lettering).
- Frames are cropped and saved as assets/friends/3d/<name>_pipe.webp (plays once),
  <name>_idle.webp (loops) and <name>_rest.webp (reduced motion). Their sizes and the friend's
  position inside the picture are the META line in assets/friend-fx.js: redo META if the pictures change.
