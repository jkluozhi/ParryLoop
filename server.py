"""零依赖静态服务器（Python 版，没装 Node.js 时用）。

用法：python server.py
自动从 5183 起找空闲端口、自动打开浏览器。按 Ctrl+C 停止。
"""
import http.server
import socketserver
import sys
import os
import threading
import webbrowser

# 有些终端/重定向场景 stdout 是块缓冲，窗口里可能半天看不到地址
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(line_buffering=True)

os.chdir(os.path.dirname(os.path.abspath(__file__)))


class Handler(http.server.SimpleHTTPRequestHandler):
    # 引擎产物里有 .wasm/.mjs，老版本 Python 的 mimetypes 认不出来，这里显式补上
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".json": "application/json",
        ".wasm": "application/wasm",
        ".bin": "application/octet-stream",
        # 第一关 BGM：MP4 容器里的 Opus
        ".m4a": "audio/mp4",
        ".mp3": "audio/mpeg",
        ".ogg": "audio/ogg",
    }

    def log_message(self, *args):
        pass


class ThreadingTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    daemon_threads = True

httpd = None
port = None
for candidate in range(5183, 5203):
    try:
        httpd = ThreadingTCPServer(("127.0.0.1", candidate), Handler)
        port = candidate
        break
    except OSError:
        continue

if httpd is None:
    print("No free port in 5183-5202. Close the program using them and retry.")
    sys.exit(1)

# 跳关入口：python server.py --chapter=3 / --chapter=4 直接把浏览器开到对应关
# （?chapter=N 由 HUD 读 location.search 后通知串联层）
_chapter = ""
for _arg in sys.argv[1:]:
    if _arg in ("--chapter=1", "--chapter=2", "--chapter=3", "--chapter=4"):
        _chapter = "?chapter=" + _arg.split("=", 1)[1]
url = "http://127.0.0.1:{}/{}".format(port, _chapter)
print("")
print("  ===============================================")
print("   Parryloop demo is running")
print("   Open in browser:  {}".format(url))
print("   Keep this window open. Closing it stops the game.")
print("  ===============================================")
print("")

if "--no-open" not in sys.argv:
    threading.Timer(0.6, lambda: webbrowser.open(url)).start()

try:
    httpd.serve_forever()
except KeyboardInterrupt:
    pass
