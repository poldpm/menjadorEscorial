/* Porta l'enllaç antic al web de l'escola i hi conserva la dieta i la setmana
   (?menu=…&setmana=…), perquè un enllaç compartit obri el mateix menú. */
(function () {
  'use strict';
  var desti = 'https://www.escorialvic.org/menu-menjador/';
  var abans = new URLSearchParams(location.search), ara = new URLSearchParams();
  var menu = abans.get('menu'), setmana = abans.get('setmana');
  if (menu && /^[a-z0-9-]{1,40}$/.test(menu)) ara.set('menu', menu);
  if (setmana && /^\d{4}-\d{2}-\d{2}$/.test(setmana)) ara.set('setmana', setmana);
  var q = ara.toString();
  location.replace(desti + (q ? '?' + q : ''));
})();
