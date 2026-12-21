"""
Vérifie les exercices de code (content/*/pratique.md et leçons) :
  - chaque bloc ```trou-python est complété avec la PREMIÈRE réponse de chaque trou,
    puis exécuté avec ses tests (partie après ---test---) ;
  - chaque bloc ```exec-python est exécuté tel quel.
Un exercice dont la solution officielle ne passe pas ses propres tests est signalé.

Usage : python3 scripts/check-pratique.py
"""
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent / "content"
BLOCK = re.compile(r"^```(trou-python|exec-python)\n(.*?)^```$", re.S | re.M)
BLANK = re.compile(r"\[\[(?!\[)(.*?)\]\](?!\])", re.S)

erreurs = 0
total = 0
for fichier in sorted(ROOT.glob("*/*.md")) + sorted(ROOT.glob("*/lessons/*.md")):
    texte = fichier.read_text(encoding="utf8")
    for m in BLOCK.finditer(texte):
        total += 1
        source = m.group(2)
        # Code d'un côté, tests de l'autre
        code, _, tests = source.partition("\n---test---\n")
        # Solution officielle : la première réponse de chaque trou
        if m.group(1) == "trou-python":
            code = BLANK.sub(lambda b: b.group(1).split("‖")[0].strip(), code)
        programme = code + "\n" + tests
        ligne = texte[: m.start()].count("\n") + 1
        res = subprocess.run([sys.executable, "-c", programme], capture_output=True, text=True, timeout=60)
        if res.returncode != 0:
            erreurs += 1
            print(f"✗ {fichier.relative_to(ROOT)}:{ligne}\n{res.stderr.strip()[-600:]}\n")

print(f"{total} blocs Python vérifiés, {erreurs} en erreur.")
sys.exit(1 if erreurs else 0)
