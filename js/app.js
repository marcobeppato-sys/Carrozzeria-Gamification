/* ===== AVVIO ===== */
(function(){
  LAB.buildShell();
  if(LAB.isInside()){ LAB.showMap(); LAB.requireName(); } else LAB.showEntrance();
})();
