/* iPhone lays the keyboard over the page: --nxkb is the room it takes, for pearl-glass.css */
(function(){var v=window.visualViewport,H=document.documentElement;if(!v)return;function kb(){var h=v.scale>1.05?0:Math.max(0,Math.round(innerHeight-v.height-v.offsetTop));H.style.setProperty('--nxkb',(h>80?h:0)+'px')}v.addEventListener('resize',kb);v.addEventListener('scroll',kb)})();
