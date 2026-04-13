import os
import subprocess

# Cambiar al directorio del proyecto
os.chdir(r"c:\Users\PC-Casa\Desktop\sistema de control y gestion de los horarios del personal de la fundacion SIBCI GUARICO")

# Ejecutar el servidor
subprocess.Popen(["node", "server.js"], creationflags=subprocess.CREATE_NEW_CONSOLE)
print("Servidor iniciado!")
