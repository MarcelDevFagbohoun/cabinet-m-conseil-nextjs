// Préchargeur : balance de justice animée, SVG + CSS uniquement.
// Rendu dans le HTML initial (aucune requête). S'affiche à chaque
// chargement complet de page (pas lors des navigations internes
// Next.js, qui ne rechargent pas le document) ; ne s'affiche pas si
// l'utilisateur préfère les animations réduites.

const dismissScript = `(function(){try{
var p=document.getElementById('cmc-preloader');if(!p)return;
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reduce){p.classList.add('is-hidden');return}
var hide=function(){p.classList.add('is-hidden')};
window.addEventListener('load',function(){setTimeout(hide,600)});
setTimeout(hide,2600);
}catch(e){var q=document.getElementById('cmc-preloader');if(q)q.classList.add('is-hidden')}})();`;

export default function Preloader() {
  return (
    <>
      <div id="cmc-preloader" aria-hidden="true">
        <div className="flex flex-col items-center">
        <div className="cmc-mark">
        <svg className="cmc-ring" viewBox="0 0 132 132" fill="none">
          <circle cx="66" cy="66" r="60" stroke="currentColor" strokeWidth="2" strokeLinecap="round" transform="rotate(-90 66 66)" />
        </svg>
        <svg
          className="cmc-scale"
          viewBox="0 0 120 130"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* socle + mât */}
          <circle cx="60" cy="18" r="3.5" fill="currentColor" stroke="none" />
          <line x1="60" y1="21" x2="60" y2="104" />
          <path d="M49 104 h22 l-5 -8 h-12 z" fill="currentColor" stroke="none" />
          <line x1="40" y1="112" x2="80" y2="112" />

          {/* fléau + plateaux (partie animée) */}
          <g className="cmc-beam">
            <line x1="16" y1="31" x2="104" y2="31" />
            <circle cx="60" cy="31" r="3.5" fill="currentColor" stroke="none" />
            <g>
              <line x1="16" y1="31" x2="16" y2="46" />
              <path d="M3 46 H29 Q16 62 3 46 Z" />
            </g>
            <g>
              <line x1="104" y1="31" x2="104" y2="46" />
              <path d="M91 46 H117 Q104 62 91 46 Z" />
            </g>
          </g>
        </svg>
        </div>
        <p className="cmc-name">Cabinet M Conseils</p>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: dismissScript }} />
    </>
  );
}
