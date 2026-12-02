document.documentElement.classList.add("js");
const menuButton=document.querySelector(".menu-toggle");
const navLinks=document.querySelector(".nav-links");
if(menuButton&&navLinks){
  menuButton.addEventListener("click",()=>{
    const isOpen=menuButton.getAttribute("aria-expanded")==="true";
    menuButton.setAttribute("aria-expanded",String(!isOpen));
    menuButton.setAttribute("aria-label",isOpen?"Abrir menú":"Cerrar menú");
    navLinks.classList.toggle("is-open",!isOpen);
  });
  navLinks.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
    menuButton.setAttribute("aria-expanded","false");
    menuButton.setAttribute("aria-label","Abrir menú");
    navLinks.classList.remove("is-open");
  }));
}
const yearElement=document.querySelector("#year");
if(yearElement)yearElement.textContent=new Date().getFullYear();
const revealElements=document.querySelectorAll(".reveal");
const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if("IntersectionObserver"in window&&!reduceMotion){
  const observer=new IntersectionObserver((entries,currentObserver)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add("is-visible");currentObserver.unobserve(entry.target);}
    });
  },{threshold:.12});
  revealElements.forEach(element=>observer.observe(element));
}else revealElements.forEach(element=>element.classList.add("is-visible"));
