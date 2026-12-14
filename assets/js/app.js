(() => {
  "use strict";
  const STORAGE_KEY = "todoListEntregable2_v1";
  const page = document.body.dataset.page || "";
  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
  const readTasks = () => { try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); return Array.isArray(value) ? value : []; } catch { return []; } };
  let tasks = readTasks();
  const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  const today = () => new Date().toISOString().slice(0,10);
  const showToast = message => {
    const node = $("#app-toast");
    if (!node || !window.bootstrap) return;
    const text = $("#toast-message"); if (text) text.textContent = message;
    bootstrap.Toast.getOrCreateInstance(node, {delay: 2800}).show();
  };
  const header = `
  <nav class="navbar navbar-expand-lg sticky-top"><div class="container">
   <a class="navbar-brand d-flex align-items-center" href="index.html"><span class="brand-mark"><i class="bi bi-check2"></i></span>To-Do List</a>
   <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Abrir navegación"><span class="navbar-toggler-icon"></span></button>
   <div class="collapse navbar-collapse" id="mainNav"><ul class="navbar-nav ms-auto align-items-lg-center">
    ${[["index.html","Inicio","inicio","bi-house"],["tareas.html","Mis tareas","tareas","bi-list-check"],["completadas.html","Completadas","completadas","bi-check2-circle"],["movil.html","Vista móvil","movil","bi-phone"],["componentes.html","Bootstrap 5","componentes","bi-code-slash"],["experiencia.html","Experiencia","experiencia","bi-journal-text"]].map(([href,label,id,icon])=>`<li class="nav-item"><a class="nav-link ${page===id?"active":""}" href="${href}"><i class="bi ${icon} me-1"></i>${label}</a></li>`).join("")}
   </ul></div></div></nav>`;
  const footer = `<footer><div class="container d-flex flex-column flex-md-row justify-content-between gap-2"><span>© ${new Date().getFullYear()} To-Do List · Proyecto académico</span><span>Programación y Diseño de Aplicaciones · Bootstrap 5</span></div></footer>`;
  $("#app-header") && ($("#app-header").innerHTML = header);
  $("#app-footer") && ($("#app-footer").innerHTML = footer);

  const dateLabel = date => date ? new Date(`${date}T12:00:00`).toLocaleDateString("es-MX",{day:"2-digit",month:"short",year:"numeric"}) : "Sin fecha límite";
  const taskMarkup = (task, completed = false) => `
   <article class="task-item" data-task-id="${escapeHTML(task.id)}">
    <input class="task-check" type="checkbox" ${completed?"checked":""} data-action="toggle" aria-label="${completed?"Restaurar":"Completar"} ${escapeHTML(task.title)}">
    <div class="task-main"><div class="task-name ${completed?"done":""}">${escapeHTML(task.title)}</div><div class="task-meta"><span><i class="bi bi-tag me-1"></i>${escapeHTML(task.category)}</span><span><i class="bi bi-calendar3 me-1"></i>${dateLabel(task.date)}</span></div></div>
    <div class="task-actions">${!completed?`<button class="icon-btn" data-action="edit" title="Editar tarea" data-bs-toggle="tooltip" aria-label="Editar"><i class="bi bi-pencil"></i></button>`:""}<button class="icon-btn delete" data-action="delete" title="Eliminar tarea" data-bs-toggle="tooltip" aria-label="Eliminar"><i class="bi bi-trash3"></i></button></div>
   </article>`;
  const emptyMarkup = (title, message, icon="bi-inbox") => `<div class="empty-state"><i class="bi ${icon}"></i><h3>${title}</h3><p class="mb-0">${message}</p></div>`;
  const renderHome = () => {
    const pending = tasks.filter(t=>!t.completed), done = tasks.filter(t=>t.completed);
    $("#stat-total") && ($("#stat-total").textContent=tasks.length);
    $("#stat-pending") && ($("#stat-pending").textContent=pending.length);
    $("#stat-done") && ($("#stat-done").textContent=done.length);
    const target=$("#home-task-list");
    if(target) target.innerHTML = pending.length ? pending.slice(0,4).map(t=>taskMarkup(t)).join("") : emptyMarkup("¡Todo listo por aquí!","Agrega una actividad para comenzar.","bi-check2-circle");
  };
  const renderPending = () => {
    const target=$("#pending-task-list"); if(!target)return;
    const search=($("#task-search")?.value||"").trim().toLocaleLowerCase("es");
    const category=$("#category-filter")?.value||"", sort=$("#sort-filter")?.value||"newest";
    let list=tasks.filter(t=>!t.completed && t.title.toLocaleLowerCase("es").includes(search) && (!category||t.category===category));
    if(sort==="oldest") list.sort((a,b)=>a.created-b.created);
    else if(sort==="date") list.sort((a,b)=>(a.date||"9999").localeCompare(b.date||"9999"));
    else list.sort((a,b)=>b.created-a.created);
    $("#pending-count") && ($("#pending-count").textContent=`${list.length} ${list.length===1?"actividad":"actividades"}`);
    target.innerHTML=list.length?list.map(t=>taskMarkup(t)).join(""):emptyMarkup("No hay resultados","Prueba con otro filtro o agrega una nueva tarea.");
    initTooltips(target);
  };
  const renderCompleted = () => {
    const list=tasks.filter(t=>t.completed), target=$("#completed-task-list");
    $("#completed-count") && ($("#completed-count").textContent=`${list.length} ${list.length===1?"completada":"completadas"}`);
    if(target) target.innerHTML=list.length?list.map(t=>taskMarkup(t,true)).join(""):emptyMarkup("Aún no hay tareas completadas","Cuando termines una actividad, márcala como completada.","bi-emoji-smile");
  };
  function initTooltips(root=document){ if(window.bootstrap) root.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el=>bootstrap.Tooltip.getOrCreateInstance(el)); }
  function refresh(){ renderHome();renderPending();renderCompleted();initTooltips(); }
  function addTask(title,category,date){
    const clean=title.trim(); if(!clean)return false;
    tasks.unshift({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),title:clean,category,date,completed:false,created:Date.now()});
    save();refresh();showToast("Actividad agregada correctamente.");return true;
  }
  const form=$("#task-form");
  form?.addEventListener("submit",event=>{event.preventDefault();const title=$("#task-title").value;if(addTask(title,$("#task-category").value,$("#task-date").value)){form.reset();$("#task-title").focus();}});
  $("#task-search")?.addEventListener("input",renderPending);
  $("#category-filter")?.addEventListener("change",renderPending);
  $("#sort-filter")?.addEventListener("change",renderPending);

  document.addEventListener("click",event=>{
    const button=event.target.closest("[data-action]"); if(!button)return;
    const row=button.closest("[data-task-id]"); if(!row)return;
    const task=tasks.find(t=>t.id===row.dataset.taskId); if(!task)return;
    const action=button.dataset.action;
    if(action==="toggle"){task.completed=button.checked;save();refresh();showToast(task.completed?"¡Tarea completada!":"Tarea restaurada a pendientes.");}
    if(action==="delete"){
      if(!window.confirm(`¿Seguro que deseas eliminar "${task.title}"?`))return;
      tasks=tasks.filter(t=>t.id!==task.id);save();refresh();showToast("La actividad fue eliminada.");
    }
    if(action==="edit"){
      const updated=window.prompt("Edita el nombre de la actividad:",task.title);
      if(updated===null)return;
      if(!updated.trim()){showToast("El nombre no puede quedar vacío.");return;}
      task.title=updated.trim();save();refresh();showToast("Cambios guardados.");
    }
  });
  $("#demo-toast-button")?.addEventListener("click",()=>showToast("¡Esta es una notificación Toast de Bootstrap!"));
  if(window.bootstrap){
    document.querySelectorAll('[data-bs-toggle="popover"]').forEach(el=>bootstrap.Popover.getOrCreateInstance(el));
    initTooltips();
  }
  refresh();
})();