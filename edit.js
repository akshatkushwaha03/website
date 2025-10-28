const assetData = [
    // SFX
    { id: 1, type: 'sfx', name: 'Cinematic Whoosh', category: 'Transitions', tags: 'whoosh, fast, transition, sound', format: '.wav', url: 'sfx_whoosh.wav' },
    { id: 2, type: 'sfx', name: 'Sci-Fi Click', category: 'UI', tags: 'interface, click, button, future', format: '.mp3', url: 'sfx_scifi_click.mp3' },
    { id: 3, type: 'sfx', name: 'Rain Loop', category: 'Nature', tags: 'weather, loop, background, ambiance', format: '.wav', url: 'sfx_rain_loop.wav' },
    { id: 4, type: 'sfx', name: 'Camera Shutter', category: 'Foley', tags: 'photo, camera, snapshot', format: '.mp3', url: 'sfx_shutter.mp3' },
    
    // BGM
    { id: 5, type: 'bgm', name: 'Lo-Fi Study Beats', category: 'Chill', tags: 'lofi, relaxing, study, no-copyright', format: '.mp3', url: 'bgm_lofi.mp3', terms: 'CC-BY' },
    { id: 6, type: 'bgm', name: 'Epic Battle Score', category: 'Cinematic', tags: 'epic, action, dramatic, score', format: '.mp3', url: 'bgm_epic.mp3', terms: 'NCS' },
    { id: 7, type: 'bgm', name: 'Upbeat Vlog Track', category: 'Pop', tags: 'vlog, happy, positive, upbeat', format: '.mp3', url: 'bgm_vlog.mp3', terms: 'Free for Commercial Use' },

    // Visual Assets (Stickers/Animated Videos)
    { id: 8, type: 'visuals', name: 'Animated Subscribe Button', category: 'GFX', tags: 'subscribe, animated, green screen, bell', format: '.mov', url: 'visual_subscribe.mov' },
    { id: 9, type: 'visuals', name: 'Hand-Drawn Arrow Sticker', category: 'Stickers', tags: 'arrow, doodle, sticker, transparent', format: '.png', url: 'visual_arrow.png' },
    { id: 10, type: 'visuals', name: 'Glitch Transition Loop', category: 'GFX', tags: 'glitch, loop, aesthetic, abstract', format: '.gif', url: 'visual_glitch.gif' },

    // Editing Resources (Transitions/Effects)
    { id: 11, type: 'editing', name: 'Fast Zoom Transition Pack', category: 'Transitions', tags: 'zoom, fast, movement, premiere', format: '.prproj', url: 'edit_zoom_pack.zip' },
    { id: 12, type: 'editing', name: 'Anamorphic Light Leaks', category: 'Overlays', tags: 'light, cinematic, bokeh, grain', format: '.mov', url: 'edit_light_leaks.mov' },
    { id: 13, type: 'editing', name: 'Film Grain 4K Overlay', category: 'Overlays', tags: 'film, texture, grain, aesthetic', format: '.mp4', url: 'edit_film_grain.mp4' },
];

// Utility function to simulate API/network robustness (required even if not calling an external API)
async function exponentialBackoff(fn, retries = 3, delay = 1000) {
    for (let i = 0; i < retries; i++) {
        try {
            return await fn();
        } catch (error) {
            if (i === retries - 1) throw error;
            // console.error(`Attempt ${i + 1} failed. Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            delay *= 2;
        }
    }
}

// --- Core Rendering Logic ---

// Function to create an asset card
function createAssetCard(asset) {
    const isAudio = asset.type === 'sfx' || asset.type === 'bgm';
    const accentText = asset.type === 'bgm' ? `<span class="text-sm text-indigo-400 font-semibold mt-1 block">License: ${asset.terms}</span>` : '';
    const previewIcon = isAudio ? 'volume-2' : 'eye';

    return `
        <div class="asset-card bg-gray-800 p-6 rounded-xl shadow-lg transition duration-300 hover:shadow-indigo-500/30 hover:ring-2 ring-indigo-500" data-name="${asset.name.toLowerCase()}" data-tags="${asset.tags.toLowerCase()}" data-type="${asset.type}">
            <div class="flex items-center justify-between mb-4">
                <span class="text-lg font-bold text-gray-100">${asset.name}</span>
                <span class="text-xs bg-indigo-900 text-indigo-300 px-3 py-1 rounded-full">${asset.category}</span>
            </div>
            <p class="text-gray-400 text-sm mb-4">Tags: ${asset.tags.split(', ').slice(0, 3).join(', ')}</p>
            ${accentText}
            <div class="flex space-x-3 mt-4">
                <button onclick="previewAsset('${asset.name}', '${asset.url}', ${isAudio})" class="flex items-center justify-center p-3 text-sm font-medium rounded-lg text-indigo-400 border border-indigo-500 hover:bg-indigo-500 hover:text-white transition duration-200 flex-grow">
                    <i data-lucide="${previewIcon}" class="w-4 h-4 mr-2"></i> Preview
                </button>
                <a href="${asset.url}" download="${asset.name}${asset.format}" class="flex items-center justify-center p-3 text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 transition duration-200 flex-grow">
                    <i data-lucide="download" class="w-4 h-4 mr-2"></i> Download
                </a>
            </div>
        </div>
    `;
}

// Function to render assets into the correct tab
function renderAssets(tabId, assets) {
    const container = document.getElementById(tabId);
    const fragment = document.createDocumentFragment();
    
    assets.forEach(asset => {
        const wrapper = document.createElement('div');
        wrapper.innerHTML = createAssetCard(asset);
        fragment.appendChild(wrapper.firstChild);
    });
    
    container.innerHTML = ''; // Clear previous content
    container.appendChild(fragment);

    // Re-render icons for newly added HTML
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// Function to filter and render all assets based on search query
function filterAssets(query) {
    const lowerQuery = query.toLowerCase().trim();
    let hasResults = false;

    ['sfx', 'bgm', 'visuals', 'editing'].forEach(type => {
        const container = document.getElementById(type);
        const assets = container.querySelectorAll('.asset-card');

        assets.forEach(card => {
            const name = card.getAttribute('data-name');
            const tags = card.getAttribute('data-tags');
            
            const matches = name.includes(lowerQuery) || tags.includes(lowerQuery);
            card.style.display = matches ? 'block' : 'none';

            if (matches) {
                hasResults = true;
            }
        });
    });

    // Show/Hide No Results Message
    document.getElementById('no-results').classList.toggle('hidden', hasResults);
}

// Function to handle asset preview (simulated)
// This function needs to be globally accessible, so it's not wrapped in the DOMContentLoaded listener.
function previewAsset(name, url, isAudio) {
    const messageBox = document.createElement('div');
    messageBox.className = 'fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4';
    messageBox.innerHTML = `
        <div class="bg-gray-800 p-8 rounded-xl shadow-2xl max-w-lg w-full transform transition-all duration-300 scale-100">
            <h3 class="text-2xl font-bold mb-4 text-indigo-400">Previewing: ${name}</h3>
            <p class="text-gray-300 mb-6">${isAudio ? 'Audio preview initiated.' : 'Visual preview placeholder.'}</p>
            ${isAudio ? 
                `<audio controls autoplay class="w-full bg-gray-700 rounded-lg p-2"><source src="#" type="audio/mpeg"></audio>` :
                `<div class="h-32 bg-gray-700 rounded-lg flex items-center justify-center text-gray-500 border border-dashed border-gray-600">
                    <i data-lucide="monitor" class="w-6 h-6 mr-2"></i> Visual/Effect Preview Mock
                </div>`
            }
            <button onclick="this.closest('.fixed').remove();" class="mt-6 w-full py-3 bg-indigo-600 rounded-lg text-white font-semibold hover:bg-indigo-700 transition duration-200">
                Close Preview
            </button>
        </div>
    `;
    document.body.appendChild(messageBox);
    if (typeof lucide !== 'undefined') {
        lucide.createIcons(); // Render icons in the modal
    }

    // Placeholder for actual audio playback logic
    if (isAudio) {
        const audio = messageBox.querySelector('audio source');
        audio.src = url;
    }
}


// --- Event Handlers and Initialization ---

document.addEventListener('DOMContentLoaded', () => {
    // Initial render of all assets
    renderAssets('sfx', assetData.filter(a => a.type === 'sfx'));
    renderAssets('bgm', assetData.filter(a => a.type === 'bgm'));
    renderAssets('visuals', assetData.filter(a => a.type === 'visuals'));
    renderAssets('editing', assetData.filter(a => a.type === 'editing'));

    // 1. Mobile Menu Toggle
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenuButton && mobileMenu) {
        mobileMenuButton.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
        // Close mobile menu on nav click
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => { mobileMenu.classList.add('hidden'); });
        });
    }


    // 2. Tab Switching Logic
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabPanes = document.querySelectorAll('.tab-pane');

    function switchTab(targetTabId) {
        tabButtons.forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-tab') === targetTabId);
        });

        tabPanes.forEach(pane => {
            pane.classList.toggle('hidden', pane.id !== targetTabId);
        });

        // Clear search when switching tabs
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.value = '';
            filterAssets('');
        }
    }

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            switchTab(button.getAttribute('data-tab'));
        });
    });

    // 3. Search Bar Functionality
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            // Debounce the search input for better performance on rapid typing
            clearTimeout(searchInput.debounceTimer);
            searchInput.debounceTimer = setTimeout(() => {
                filterAssets(e.target.value);
            }, 300); // 300ms debounce
        });
    }

    // Initial icon creation for all static elements
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
});
