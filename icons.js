'use strict';
const Icons = (() => {
  const paths={
    garden:'<path d="M12 21v-9M12 16c-6 1-9-2-9-7 6 0 9 3 9 7Zm0-4c0-6 4-9 9-9 0 6-3 9-9 9Z"/>',
    bee:'<ellipse cx="12" cy="14.2" rx="7.4" ry="5.1" transform="rotate(-12 12 14.2)"/><path d="m9 10 2 9m2-10 2 9M5 15l-2 1m14-7 2-3M9.7 9.4C3 8.5 4 3.2 7.4 4c2.1.5 3 2.7 3.6 5.1C10.4 1.7 17 2.3 16 6c-.5 1.4-1.6 2.5-3.1 3.5"/><circle cx="17.1" cy="12.8" r=".6" fill="currentColor" stroke="none"/>',
    gift:'<rect x="3" y="9" width="18" height="4" rx="1"/><path d="M5 13v8h14v-8m-7-4v12m0-12C3 10 5 3 8.2 4c2 .4 3.2 2.7 3.8 5Zm0 0c9 1 7-6 3.8-5-2 .4-3.2 2.7-3.8 5Z"/>',
    volume:'<path d="M3 10h4l5-4v12l-5-4H3Zm13-2a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    class:'<circle cx="10" cy="8.2" r="3.2"/><path d="M3.5 19a6.5 6.5 0 0 1 13 0m.2-13a3 3 0 0 1 0 5.6m1.8 2.5a5.3 5.3 0 0 1 3 4.9"/>',
    flower:'<path d="M12 7c-5.4-8-11 0-5.5 3.4-8.9 1.8-4.3 10.2 2.1 6.1 0 9 9.2 6.7 7.5-.5 7 3.4 10-5.1 2.1-6.2 4-7.1-4.4-10.1-6.2-2.8Z"/><circle cx="12" cy="12.5" r="2.5"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1.5v3m0 15v3m10.5-10.5h-3m-15 0h-3m18-7.5-2 2m-11 11-2 2m15 0-2-2m-11-11-2-2"/>',
    check:'<path d="m5 12 4.5 4.5L19 7"/>',
    circleCheck:'<circle cx="12" cy="12" r="9"/><path d="m7.5 12 3 3 6-6"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    honey:'<path d="M12 3C10 6 5 11.8 5 15a7 7 0 0 0 14 0c0-3.2-5-9-7-12Z"/><path d="M8.5 15a3.4 3.4 0 0 0 2 3.2"/>',
    mic:'<rect x="8.5" y="2" width="7" height="13" rx="3.5"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v4m-4 0h8"/>',
    stop:'<rect x="5" y="5" width="14" height="14" rx="2"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    edit:'<path d="m15 5 4 4M4 20l4.5-.9L20 7.5a2.8 2.8 0 0 0-4-4L4.9 15.2 4 20Z"/>',
    minus:'<path d="M5 12h14"/>',
    pot:'<path d="M4 11h16v4H4zm2 4 2 6h8l2-6M12 11V8m0 1C7 9 6 6 6 4c4 0 6 2 6 5Zm0-1c0-4 3-6 6-6-.2 4-2 6-6 6Z"/>',
    calendar:'<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M4 10h16"/>',
    menu:'<path d="M5 7h14M5 12h14M5 17h14"/>'
  };
  return (name,size=20)=>'<svg class="icon" aria-hidden="true" focusable="false" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||'')+'</svg>';
})();
