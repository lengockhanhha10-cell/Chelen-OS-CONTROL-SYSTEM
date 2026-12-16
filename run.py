"""Serve the desktop locally and read the current print queue on request."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re, json, os, subprocess, webbrowser

class Desktop(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.headers.get('Host') != 'localhost:8092':
            return self.send_error(403)
        if re.fullmatch(r"/(?:spring|sintel|bunny)\.mp4", self.path):
            file = Path(self.path[1:])
            size = file.stat().st_size
            interval = re.fullmatch(r"bytes=(\d+)-(\d*)", self.headers.get("Range", ""))
            start, end = 0, size-1
            if interval:
                start = int(interval[1])
                end = min(end, int(interval[2] or end))
                if start > end:
                    return self.send_error(416)
            self.send_response(206 if interval else 200)
            if interval:
                self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Type", "video/mp4")
            self.send_header("Content-Length", str(end-start+1))
            self.end_headers()
            with file.open("rb") as stream:
                stream.seek(start)
                remaining = end-start+1
                while remaining:
                    chunk = stream.read(min(remaining,65536))
                    if not chunk:
                        break
                    try:
                        self.wfile.write(chunk)
                    except (BrokenPipeError, ConnectionResetError):
                        break
                    remaining -= len(chunk)
            return
        if self.path != '/queue':
            return super().do_GET()
        if self.headers.get('X-Chelen') != 'queue':
            return self.send_error(403)
        cmd = (['powershell.exe','-NoProfile','-NonInteractive','-Command',
                '$ErrorActionPreference="Stop"; Get-CimInstance Win32_PrintJob | ForEach-Object { "$($_.Name) - $($_.JobStatus)" }']
               if os.name == 'nt' else ['lpstat','-o'])
        try:
            result=subprocess.run(cmd,capture_output=True,text=True,timeout=8,check=True)
            rows=result.stdout.strip().splitlines()
        except FileNotFoundError:
            rows={"error":cmd[0]+" is unavailable on this computer."}
        except subprocess.TimeoutExpired:
            rows={"error":"Print service timed out."}
        except (OSError, UnicodeError, subprocess.SubprocessError):
            rows={"error":"Print service unavailable. Check the print service and permissions."}
        data=json.dumps(rows).encode()
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(data)

if __name__=='__main__':
    os.chdir(Path(__file__).resolve().parent)
    with ThreadingHTTPServer(('127.0.0.1',8092),Desktop) as server:
        print('http://localhost:8092')
        webbrowser.open('http://localhost:8092')
        server.serve_forever()
