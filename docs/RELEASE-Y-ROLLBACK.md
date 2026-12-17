# Release y rollback (GitHub Pages)

Checklist corto para publicar cambios en Empleo Tracker+ sin ambigüedad.

## Antes de publicar
- [ ] Trabajar en la copia/clone correcto (empleo-tracker-plus).
- [ ] Revisar git status --short (sin archivos inesperados).
- [ ] No incluir secretos/datos personales.
- [ ] Si cambió data/*.json, index.html, pp.js o styles.css: correr 
pm test.

## Publicación
- [ ] 
pm test en verde.
- [ ] 
ode scripts/security-check.mjs --staged en verde (antes de commit).
- [ ] Commit con mensaje claro (eat:, ix:, docs:, data:).
- [ ] git push origin main.

## Verificación post-push
- [ ] Confirmar commit en main.
- [ ] Abrir https://daos209.github.io/empleo-tracker-plus/ y hacer hard refresh (Ctrl+F5).
- [ ] Verificar que index.html cargue assets con ?v=... actuales (cache busting).
- [ ] Revisar consola del navegador (sin error rojo bloqueante).

## Rollback
- Preferido: git revert <commit> + push (mantiene historial).
- Evitar eset --hard en historial compartido salvo emergencia acordada.
- Si el problema es solo cache: confirmar nuevo build con ?v= y repetir hard refresh.

## Evidencia mínima
- Resultado de 
pm test.
- Hash de commit.
- Nota breve en eports/ o docs/ESTADO.md si fue incidente/release relevante.