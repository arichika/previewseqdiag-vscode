// The standard v13 entry omits the layout and rendering plugins used by v12.
import mermaid from '@mermaid-js/mermaid-max';
import icons from '@iconify-json/fa6-solid/icons.json' with { type: 'json' };

/*! Font Awesome 6 Solid by Dave Gandy (https://fontawesome.com/) via Iconify, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) */
mermaid.registerIconPacks([
  { name: 'fa', icons },
  { name: 'fas', icons },
]);

export default mermaid;
