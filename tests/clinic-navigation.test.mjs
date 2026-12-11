import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const page=readFileSync("app/admin/clinica/page.tsx","utf8");
const css=readFileSync("app/admin/clinica/clinic-navigation.css","utf8");
const clinic=readFileSync("public/admin-clinica.js","utf8");
const shell=readFileSync("public/admin-shell.js","utf8");
const pwa=readFileSync("public/clinic-pwa.js","utf8");
test("Barra única, controles y enlaces existentes",()=>{
 assert.equal((page.match(/className="clinic-tabs clinic-navigation"/g)||[]).length,1);
 for(const id of ["clinic-view-today","clinic-view-patients","clinic-refresh","clinic-logout"])
 assert.equal((page.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
 assert.doesNotMatch(page,/id="clinic-view-pending"/);
 assert.doesNotMatch(page,/id="clinic-pending-badge"/);
 for(const href of ["/admin/agenda/","/admin/recursos/","/admin/notificaciones/","/admin/articulos/","/admin/economia/","/admin/"])
 assert.ok(page.includes('href="'+href+'"'),href);
 assert.doesNotMatch(page,/href="\/admin\/mensajes\//);
 assert.match(page,/<details className="clinic-more-menu">/);
 assert.match(page,/className="clinic-sidebar-direct"/);
 assert.match(clinic,/button\?\.setAttribute\("aria-current", "page"\)/);
 assert.match(shell,/pathname\.startsWith\("\/admin\/clinica"\)/);
 assert.match(pwa,/\.clinic-more-install-slot/);
});
test("Navegación móvil fija y escritorio lateral, sin tapar contenido",()=>{
 assert.match(css,/@media\(max-width:800px\)/);
 assert.match(css,/grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
 assert.match(css,/env\(safe-area-inset-bottom\)/);
 assert.match(css,/@media\(min-width:1000px\)/);
});

test("mensajería retirada sin eliminar registros ni otros servicios",()=>{
 const worker=readFileSync("worker.ts","utf8");
 const portal=readFileSync("app/mi-espacio/page.tsx","utf8");
 const shared=readFileSync("app/admin/workspace-nav.tsx","utf8");
 const hub=readFileSync("app/admin/page.tsx","utf8");
 assert.doesNotMatch(shared,/href: "\/admin\/mensajes\//);
 assert.doesNotMatch(hub,/href: "\/admin\/mensajes\//);
 assert.doesNotMatch(portal,/<PortalPatientMessages/);
 assert.match(worker,/La mensajería interna está desactivada[^\n]*410/);
 assert.doesNotMatch(worker,/return patientMessages\(request|ctx\.waitUntil\(notifyPatientMessages/);
 assert.match(worker,/return handlePatientPortalResponse/);
 assert.match(worker,/return handlePatientPortalMaterialPdf/);
});
