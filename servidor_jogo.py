import http.server
import socketserver
import threading
import webbrowser


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    with socketserver.TCPServer(("127.0.0.1", 0), NoCacheHandler) as httpd:
        port = httpd.server_address[1]
        url = f"http://127.0.0.1:{port}/index.html"
        print(f"Servidor ativo em {url}")
        print("(Mantenha esta janela aberta enquanto estiver jogando)")
        threading.Timer(0.4, lambda: webbrowser.open(url)).start()
        httpd.serve_forever()


if __name__ == "__main__":
    main()
