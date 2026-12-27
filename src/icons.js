// Thin line icons for the navigation and viewer.
const symbols = {
 ArrowUpRight:'<path d="M5 19 19 5M5 5h14v14"/>',
 ArrowUp:'<path d="M12 21V3m-8 8 8-8 8 8"/>',
 ArrowDown:'<path d="M12 3v18m-8-8 8 8 8-8"/>',
 ArrowLeft:'<path d="M21 12H3m8 8-8-8 8-8"/>',
 ArrowRight:'<path d="M3 12h18m-8 8 8-8-8-8"/>',
 Box:'<path d="M12 1.5 22 7v10l-10 5.5L2 17V7ZM2 7l10 5.5L22 7M12 12.5v10"/>',
 X:'<path d="m5 5 14 14M5 19 19 5"/>',
 Globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.3" ry="10"/><path d="M2 12h20"/>',
 ChevronDown:'<path d="m5 9 7 7 7-7"/>',
 Menu:'<path d="M2 7h20M2 16h20"/>',
 LayoutGrid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 AlignJustify:'<path d="M2 5h20M2 12h20M2 19h20"/>',
 Instagram:'<rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.5" cy="6.5" r=".65"/>',
 Facebook:'<path d="M14 22v-9h3l.7-4H14V7c0-1.3.5-2 2.1-2H18V2.1L15.5 2C11.5 2 10 4.4 10 7v2H7v4h3v9Z"/>',
 Phone:'<path d="m4 3 4-.5 2 5-2 2.3a14 14 0 0 0 6.2 6.2l2.3-2 5 2-.5 4c-.3 1.3-1.4 1.8-3 1.5C10.7 20.5 3.5 13.3 2.5 6 2.2 4.4 2.7 3.3 4 3Z"/>',
 MapPin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
 Copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1"/>',
 Check:'<path d="m4 12 5 5L20 6"/>',
 MessageSquare:'<path d="M5 3h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2Z"/>',
 Expand:'<path d="M9 3H3v6M15 3h6v6m0 6v6h-6M9 21H3v-6"/>',
 RotateCcw:'<path d="M3 3v6h6M3 9a9 9 0 1 1 .6 7"/>',
 Eye:'<path d="M1 12q11-16 22 0Q12 28 1 12Z"/><circle cx="12" cy="12" r="3"/>',
 Minus:'<path d="M5 12h14"/>', Plus:'<path d="M5 12h14M12 5v14"/>',
 Image:'<rect x="2" y="3" width="20" height="18" rx="2"/><path d="m2 17 5-5 4 4 6-7 5 6"/><circle cx="8" cy="8" r="1.5"/>',
 Layers3:'<path d="m12 2 10 5-10 5L2 7Zm10 10-10 5-10-5m20 5-10 5-10-5"/>'
}
function ic(name,size=18){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55" aria-hidden="true">'+symbols[name]+'</svg>'
}
Object.assign(symbols,{
 'Play':'<path d="M6 3 21 12 6 21Z" fill="currentColor" stroke="none"/>',
 'Pause':'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
 'Link':'<path d="m9 15 6-6M6 11l-1.5 1.5a5 5 0 0 0 7 7L14 17M10 7l2.5-2.5a5 5 0 0 1 7 7L18 13"/>',
 'Spin':'<path d="M7 11 3 8l3-4M3 8c13-5 24 4 15 8M17 13l4 3-3 4M21 16C8 21-3 12 6 8"/><circle cx="12" cy="12" r="2"/>',
 'Shrink':'<path d="M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6"/>',
 'Calendar':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/>'
})
