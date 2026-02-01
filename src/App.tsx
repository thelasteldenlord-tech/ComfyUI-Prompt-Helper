import React, { useState, useEffect } from 'react';
import {
  Copy,
  Trash2,
  Settings,
  Layers,
  Aperture,
  Palette,
  Zap,
  Monitor,
  ChevronDown,
  ChevronUp,
  Wand2,
  Share2,
  RefreshCw,
  Plus,
  Shuffle,
  Eye,
  BookOpen,
  Search,
  Mic
} from 'lucide-react';

// --- DATA & PRESETS ---

interface ModelDef {
  name: string;
  description: string;
  resolutions: string[];
  defaultNeg: string;
  boosters: string[];
  prefix?: string;
}

const MODELS: Record<string, ModelDef> = {
  'SD1.5': {
    name: 'Stable Diffusion 1.5',
    description: 'Classic. Prefers comma-separated tags.',
    resolutions: ['512x512', '512x768', '768x512', '768x768'],
    defaultNeg: 'low quality, bad anatomy, worst quality, text, watermark, glitch, deformed, mutated, ugly',
    boosters: ['masterpiece', 'best quality', 'highly detailed', '8k', 'hdr', 'realistic', 'photorealistic', 'sharp focus', 'cinematic lighting']
  },
  'SDXL': {
    name: 'SDXL 1.0 / Refiner',
    description: 'Prefers natural language. Higher res.',
    resolutions: ['1024x1024', '1152x896', '896x1152', '1216x832', '832x1216'],
    defaultNeg: 'blur, low quality, bad anatomy, text, watermark',
    boosters: ['cinematic lighting', 'hyperrealistic', 'sharp focus', '4k']
  },
  'PONY': {
    name: 'Pony / Illustrious (SDXL)',
    description: 'Requires specific score tags. Anime focused.',
    resolutions: ['1024x1024', '832x1216', '1216x832'],
    defaultNeg: 'score_6, score_5, score_4, mosaic censoring, bar censor, blurry',
    boosters: ['score_9', 'score_8_up', 'score_7_up', 'source_anime'],
    prefix: 'score_9, score_8_up, score_7_up, source_anime, '
  },
  'SD3.5': {
    name: 'Stable Diffusion 3.5',
    description: 'Excellent prompt adherence. Natural language.',
    resolutions: ['1024x1024', '1344x768', '768x1344'],
    defaultNeg: 'bad quality, bad anatomy, distorted, blurry',
    boosters: ['high fidelity', 'detailed texture', 'vivid colors']
  },
  'Illustrious': {
    name: 'Illustrious (SDXL)',
    description: 'Anime-focused SDXL variant. Uses score tags.',
    resolutions: ['1024x1024', '832x1216', '1216x832'],
    defaultNeg: 'score_6, score_5, score_4, mosaic censoring, bar censor, blurry',
    boosters: ['score_9', 'score_8_up', 'score_7_up', 'source_anime'],
    prefix: 'score_9, score_8_up, score_7_up, source_anime, very high quality, masterpiece, very_awa, very_aesthetic, '
  },
  'SDXL-refiner': {
    name: 'SDXL Refiner',
    description: 'Refinement model for SDXL base images.',
    resolutions: ['1024x1024', '1152x896', '896x1152', '1216x832', '832x1216'],
    defaultNeg: 'blur, low quality, bad anatomy, text, watermark',
    boosters: ['cinematic lighting', 'hyperrealistic', 'sharp focus', '4k']
  },
  'QWEN Text to Speech': {
    name: 'QWEN Text to Speech',
    description: 'Text-to-speech model for generating high-quality audio.',
    resolutions: ['N/A'],
    defaultNeg: 'N/A',
    boosters: ['clear voice', 'natural intonation', 'high fidelity']
  }
};

interface CategoryDef {
  icon: React.ReactNode;
  title: string;
  tags: string[];
}

const CATEGORIES: Record<string, CategoryDef> = {
  medium: {
    icon: <Palette size={18} />,
    title: "Medium & Art Style",
    tags: [
      "photograph", "digital illustration", "oil painting", "watercolor", "3d render",
      "anime style", "concept art", "matte painting", "charcoal sketch", "pixel art",
      "cyberpunk", "steampunk", "vaporwave", "noir", "ukiyo-e", "impasto", "surrealism", "pop art", "cubism", "minimalism",
      "vector art", "line art", "collage", "mixed media",
      "film still", "documentary style", "vintage photograph", "polaroid", "lomography", "hdr photograph", "tilt-shift",
      "long exposure", "time-lapse", "drone photography", "underwater photography", "astrophotography", "macro photography",
      "fashion photography", "street photography", "wildlife photography",
      "studio photography", "architectural photography", "aerial photography", "sports photography", "event photography",
      "black and white", "sepia tone", "high contrast", "soft focus", "grainy texture", "cinematic",
      "hyperrealism", "photorealism", "low poly", "pixelated", "glitch art", "3d model", "vray render", "unreal engine", "blender render",
      "nsfw", "erotic art", "hentai", "ecchi", "lewd", "suggestive", "pornographic"
    ]
  },
  camera: {
    icon: <Aperture size={18} />,
    title: "Camera & View",
    tags: [
      "wide angle", "telephoto lens", "macro shot", "fish-eye", "bokeh", "tilt-shift", "zoomed out",
      "close up", "panoramic", "overhead shot", "side view", "front view", "back view",
      "bird's eye view", "worm's eye view", "dramatic perspective", "forced perspective",
      "depth of field", "motion blur", "aerial view", "low angle", "dutch angle",
      "iso 100", "f/1.8", "50mm lens", "gopro footage", "isometric"
    ]
  },
  lighting: {
    icon: <Zap size={18} />,
    title: "Lighting & Atmosphere",
    tags: [
      "golden hour", "soft lighting", "volumetric lighting", "studio lighting", "neon lights",
      "bioluminescent", "cinematic lighting", "god rays", "rim lighting", "lens flare",
      "dark and moody", "overcast", "natural light", "hard shadows",
      "foggy", "misty", "rainy", "sunset", "sunrise", "nighttime", "twilight", "dawn", "dusk",
      "dramatic lighting", "high contrast", "backlit", "silhouette", "glowing", "ethereal", "dreamy",
      "hazy", "smoky", "colorful lighting", "monochromatic", "vibrant colors", "muted colors",
      "psychedelic colors", "pastel colors"
    ]
  },
  details: {
    icon: <Layers size={18} />,
    title: "Details & Texture",
    tags: [
      "intricate details", "highly detailed", "sharp focus", "rough texture", "smooth",
      "glossy", "metallic", "rusty", "organic", "geometric patterns", "fractal",
      "engraved", "embossed", "weathered", "worn", "cracked", "peeling paint",
      "cobblestone", "circuitry", "steampunk elements", "futuristic design",
      "baroque style", "rococo style", "gothic architecture", "art deco", "art nouveau",
      "ornate", "lavish", "minimalist design", "brutalist architecture", "cybernetic implants", "biomechanical elements",
      "tattoos", "scars", "wrinkles", "freckles", "pockmarks", "dirt", "grime", "blood splatter",
      "water droplets", "snowflakes", "leaves", "flowers", "feathers", "fur texture", "scaly skin",
      "crystal formations", "ice texture", "fire and flames", "smoke effects",
      "liquid effects", "sand texture", "muddy ground", "urban decay", "nature overgrowth",
      "cobwebs", "graffiti", "neon signs", "holographic effects",
      "glitch effects", "pixelation", "vaporwave aesthetics", "retro wave aesthetics", "futuristic cityscape",
      "alien technology", "steampunk machinery", "cyberpunk fashion", "post-apocalyptic scenery",
      "dystopian elements", "utopian design", "surreal landscapes", "dreamlike atmosphere", "fantastical creatures",
      "mythological references", "historical elements", "cultural motifs", "symbolism", "abstract patterns"
    ]
  }
};

const BOORU_CATEGORIES: Record<string, CategoryDef> = {
  hair: {
    icon: <Palette size={18} />,
    title: "Hair",
    tags: [
      "blonde hair", "brunette hair", "red hair", "blue hair", "white hair", "pink hair",
      "green hair", "purple hair", "silver hair", "black hair", "multicolored hair",
      "gradient hair", "streaked hair", "long hair", "short hair", "twintails", "ponytail",
      "braids", "bob cut", "bangs", "side ponytail", "hair bun", "messy hair",
      "straight hair", "wavy hair", "curly hair", "drill hair", "hime cut", "ahoge",
      "hair over one eye", "hair ribbon", "hair ornament", "hairclip", "hairband",
      "twin braids", "low ponytail", "high ponytail", "sidelocks", "forehead",
      "hair flower", "hair bow", "antenna hair", "floating hair"
    ]
  },
  eyes: {
    icon: <Eye size={18} />,
    title: "Eyes",
    tags: [
      "blue eyes", "red eyes", "green eyes", "brown eyes", "purple eyes",
      "yellow eyes", "aqua eyes", "orange eyes", "pink eyes", "heterochromia",
      "closed eyes", "half-closed eyes", "glowing eyes", "empty eyes",
      "heart-shaped pupils", "slit pupils", "crying", "tears", "wink",
      "one eye closed", "sparkling eyes", "detailed eyes", "bright eyes",
      "dark eyes", "multicolored eyes", "eye reflection", "eyelashes",
      "long eyelashes", "makeup", "eyeshadow"
    ]
  },
  expression: {
    icon: <Zap size={18} />,
    title: "Expression",
    tags: [
      "smile", "grin", "open mouth", "blush", "frown", "angry", "surprised",
      "sad", "embarrassed", "smirk", "tongue out", "pout", "expressionless",
      "nervous", "scared", "laughing", "crying", "confused", "determined",
      "annoyed", "bored", "sleepy", "happy", "shy", "serious", "worried",
      "evil smile", "gentle smile", "closed mouth", "light smile",
      "parted lips", "clenched teeth", ":3", ":d", ":o", "sweatdrop"
    ]
  },
  body: {
    icon: <Layers size={18} />,
    title: "Body",
    tags: [
      "petite", "curvy", "muscular", "slim", "large breasts", "small breasts",
      "flat chest", "medium breasts", "abs", "wide hips", "thick thighs",
      "tail", "wings", "horns", "animal ears", "cat ears", "fox ears",
      "elf ears", "dark skin", "pale skin", "tan skin", "pointy ears",
      "fangs", "claws", "mole", "freckles", "scar", "tattoo",
      "long legs", "short", "tall", "plump", "slender", "athletic",
      "demon tail", "angel wings", "bat wings", "dragon horns", "rabbit ears",
      "wolf ears", "kemonomimi", "navel"
    ]
  },
  clothing: {
    icon: <Aperture size={18} />,
    title: "Clothing",
    tags: [
      "school uniform", "maid outfit", "kimono", "armor", "dress", "bikini",
      "swimsuit", "hoodie", "jacket", "skirt", "shorts", "thighhighs",
      "stockings", "boots", "gloves", "hat", "glasses", "choker",
      "gothic lolita", "miko", "nun", "witch hat", "sailor collar",
      "cape", "apron", "ribbon", "bow", "necktie", "scarf", "belt",
      "crown", "tiara", "headband", "hair ribbon", "earrings", "necklace",
      "bracelet", "ring", "detached sleeves", "chinese clothes",
      "military uniform", "suit", "casual clothes", "sportswear",
      "leotard", "bodysuit", "crop top", "tank top", "t-shirt",
      "blouse", "cardigan", "sweater", "coat", "cloak",
      "miniskirt", "pleated skirt", "long skirt", "pants", "jeans",
      "high heels", "sneakers", "sandals", "barefoot", "socks",
      "knee boots", "thigh boots", "over-knee socks", "garter straps",
      "underwear", "lingerie", "nightgown", "pajamas"
    ]
  },
  pose: {
    icon: <Monitor size={18} />,
    title: "Pose & Action",
    tags: [
      "standing", "sitting", "lying down", "kneeling", "walking", "running",
      "jumping", "sleeping", "looking at viewer", "from behind", "from above",
      "from below", "full body", "upper body", "portrait", "cowboy shot",
      "peace sign", "crossed arms", "hands on hips", "hand on chest",
      "reaching out", "fighting stance", "leaning forward", "arms up",
      "stretching", "dancing", "floating", "flying", "falling",
      "looking back", "looking away", "looking up", "looking down",
      "head tilt", "profile", "three-quarter view", "dynamic pose",
      "action pose", "relaxed", "hugging", "holding weapon",
      "holding book", "eating", "drinking", "reading", "writing",
      "playing instrument", "singing", "waving", "pointing"
    ]
  },
  composition: {
    icon: <Settings size={18} />,
    title: "Composition",
    tags: [
      "solo", "1girl", "1boy", "2girls", "multiple girls", "couple",
      "group", "yuri", "hetero", "1other", "2boys", "multiple boys",
      "3girls", "crowd", "everyone"
    ]
  },
  background: {
    icon: <Palette size={18} />,
    title: "Background",
    tags: [
      "simple background", "white background", "gradient background",
      "outdoors", "indoors", "school", "bedroom", "forest", "beach",
      "city", "night sky", "sunset", "rain", "snow", "cherry blossoms",
      "castle", "ruins", "space", "underwater", "garden", "rooftop",
      "library", "cafe", "kitchen", "bathroom", "park", "mountain",
      "river", "lake", "ocean", "desert", "cave", "dungeon",
      "temple", "church", "bridge", "street", "alley", "train station",
      "classroom", "office", "hospital", "sky", "clouds",
      "starry sky", "moonlight", "sunrise", "twilight",
      "fog", "lightning", "aurora", "rainbow"
    ]
  },
  quality: {
    icon: <Wand2 size={18} />,
    title: "Quality & Rating",
    tags: [
      "masterpiece", "best quality", "absurdres", "highres",
      "very high quality", "extremely detailed", "detailed background",
      "detailed face", "detailed eyes", "beautiful", "aesthetic",
      "score_9", "score_8_up", "score_7_up", "score_6_up",
      "source_anime", "source_pony", "source_furry",
      "rating_safe", "rating_questionable", "rating_explicit",
      "very_awa", "very_aesthetic"
    ]
  }
};

interface GuideDef {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  nodes: string;
  model: string;
  prompt: string;
  negative: string;
  resolution: string;
}

const GUIDES: GuideDef[] = [
  {
    id: 'lineart',
    title: 'Line Art / Coloring Book Pages',
    icon: <Palette size={16} />,
    description: 'Generate clean line art suitable for coloring books. Uses high CFG (9-12) for crisp outlines.',
    nodes: 'CLIP Text Encode → KSampler → VAE Decode. Optional ControlNet lineart preprocessor. High CFG (9-12).',
    model: 'SD1.5',
    prompt: 'line art, coloring book page, clean lines, black and white, simple background, white background, no shading, bold outlines, children\'s coloring book, highly detailed line drawing',
    negative: 'color, shading, gradient, gray, filled, photorealistic, blurry, low quality, watermark',
    resolution: '512x512'
  },
  {
    id: 'tts',
    title: 'TTS Voice Cloning (QWEN)',
    icon: <Mic size={16} />,
    description: 'Generate natural speech with a cloned voice using QWEN TTS. Requires 5-15s clean reference audio.',
    nodes: 'Requires ComfyUI-QWEN-TTS custom node pack. Load Audio → QWEN TTS Node → Save Audio. 5-15s clean reference audio.',
    model: 'QWEN Text to Speech',
    prompt: '[Reference audio: provide 5-15s clean voice sample] Generate natural, expressive speech with cloned voice. Clear enunciation, natural pacing.',
    negative: '',
    resolution: 'N/A'
  },
  {
    id: 'anime',
    title: 'Anime Character (Pony/Illustrious)',
    icon: <Wand2 size={16} />,
    description: 'Generate anime-style characters with Illustrious model. Score tags go first for best quality.',
    nodes: 'Standard txt2img. Score tags first. 1024x1024 or 832x1216 portrait.',
    model: 'Illustrious',
    prompt: 'score_9, score_8_up, score_7_up, source_anime, very high quality, masterpiece, 1girl, solo, long hair, blue eyes, school uniform, standing, looking at viewer, simple background, smile',
    negative: 'score_6, score_5, score_4, mosaic censoring, bar censor, blurry, low quality, bad anatomy, extra limbs',
    resolution: '832x1216'
  },
  {
    id: 'img2img',
    title: 'Image to Image Refinement',
    icon: <RefreshCw size={16} />,
    description: 'Refine existing images with the SDXL refiner. Adjust denoise strength: 0.3-0.5 subtle, 0.6-0.8 significant.',
    nodes: 'Load Image → VAE Encode → KSampler (denoise 0.3-0.5 subtle, 0.6-0.8 significant) → VAE Decode.',
    model: 'SDXL-refiner',
    prompt: 'cinematic lighting, hyperrealistic, sharp focus, 4k, enhanced details, professional photography',
    negative: 'blur, low quality, bad anatomy, text, watermark, artifacts',
    resolution: '1024x1024'
  },
  {
    id: 'horror',
    title: 'Horror Scene',
    icon: <Zap size={16} />,
    description: 'Create eerie horror scenes with dark, moody lighting and unsettling details. Perfect for horror-themed art.',
    nodes: 'Standard txt2img. Use dark and moody lighting tags. 1024x1024 or 768x1024 resolution.',
    model: 'Any SDXL Variant',
    prompt: 'dark and moody, eerie atmosphere, foggy, abandoned building, creepy details, unsettling shadows, horror scene, night time, dim lighting, haunted, slasher, splatter, gore, survival, monster, supernatural, ghost, vampire, zombie, werewolf, demonic, cannibal, body horror, psychological, psycho-biddy, gothic, occult, haunted house, ghost story, urban legend, eco-horror, alien, cosmic, creature feature, splatterpunk, torture porn, j-horror, k-horror, erotic horror, comedy horror, monster comedy, natural horror, found footage, silent horror, mummy, occult detective, apocalyptic, post-apocalyptic, dystopian, science fiction horror, religious horror, historical horror, folk horror, survival horror, slasher flick, body horror, unsettling shadows, haunted house, creepy forest',
    negative: 'worst quality, low quality, blurry, distorted, cartoonish, bright, cheerful, colorful, happy, peaceful, serene, cute, adorableunrealistic, text, watermark', 
    resolution: '1024x1024' 
  }
];

// --- WILDCARD HELPERS ---

/** Count how many {a|b|c} wildcard expressions are in a string */
function countWildcards(text: string): number {
  const matches = text.match(/\{[^}]*\|[^}]*\}/g);
  return matches ? matches.length : 0;
}

/** Resolve all {a|b|c} wildcards by picking a random option from each */
function resolveWildcards(text: string): string {
  return text.replace(/\{([^}]*)\}/g, (_match, inner: string) => {
    const options = inner.split('|').map(s => s.trim()).filter(Boolean);
    if (options.length === 0) return '';
    return options[Math.floor(Math.random() * options.length)];
  });
}

// --- COMPONENTS ---

const Tooltip: React.FC<{ text: string; children: React.ReactNode }> = ({ text, children }) => (
  <div className="group relative flex flex-col items-center">
    {children}
    <div className="absolute bottom-full mb-2 hidden flex-col items-center group-hover:flex z-50">
      <span className="relative z-10 p-2 text-xs leading-none text-white whitespace-nowrap bg-gray-900 shadow-lg rounded-md">
        {text}
      </span>
      <div className="w-3 h-3 -mt-2 rotate-45 bg-gray-900"></div>
    </div>
  </div>
);

const Section: React.FC<{
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  isOpen: boolean;
  toggle: () => void;
}> = ({ title, icon, children, isOpen, toggle }) => (
  <div className="border border-slate-700/50 rounded-lg bg-slate-800/30 overflow-hidden mb-3">
    <button
      onClick={toggle}
      className="w-full flex items-center justify-between p-3 text-slate-200 hover:bg-slate-700/30 transition-colors"
    >
      <div className="flex items-center gap-2 font-medium">
        <span className="text-indigo-400">{icon}</span>
        {title}
      </div>
      {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
    </button>
    {isOpen && (
      <div className="p-3 border-t border-slate-700/50 bg-slate-900/20">
        {children}
      </div>
    )}
  </div>
);

// --- MAIN APP ---

export default function App() {
  // State
  const [positive, setPositive] = useState("");
  const [negative, setNegative] = useState("");
  const [selectedModel, setSelectedModel] = useState("SDXL");
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({ medium: true });
  const [resolution, setResolution] = useState("");
  const [seed, setSeed] = useState(-1);
  const [copied, setCopied] = useState<string | null>(null);

  // Wildcard builder state
  const [wildcardOptions, setWildcardOptions] = useState<string[]>(['', '']);
  const [resolvedPreview, setResolvedPreview] = useState<string | null>(null);

  // Booru tag search state
  const [booruSearch, setBooruSearch] = useState("");

  // Persist to local storage
  useEffect(() => {
    const saved = localStorage.getItem('comfy-architect-v1');
    if (saved) {
      const data = JSON.parse(saved);
      setPositive(data.positive || "");
      setNegative(data.negative || "");
      setSelectedModel(data.selectedModel || "SDXL");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('comfy-architect-v1', JSON.stringify({
      positive, negative, selectedModel
    }));
  }, [positive, negative, selectedModel]);

  // Update resolution when model changes
  useEffect(() => {
    if (MODELS[selectedModel] && MODELS[selectedModel].resolutions.length > 0) {
      setResolution(MODELS[selectedModel].resolutions[0]);
    }
  }, [selectedModel]);

  // Handlers
  const handleAddTag = (tag: string, type = 'positive') => {
    const targetSet = type === 'positive' ? setPositive : setNegative;
    const targetVal = type === 'positive' ? positive : negative;

    if (targetVal.includes(tag)) return;

    const separator = targetVal.endsWith(',') || targetVal.trim() === '' ? ' ' : ', ';
    targetSet(prev => `${prev.trim()}${separator}${tag}`);
  };

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const clearPrompts = () => {
    if (confirm("Clear all prompts?")) {
      setPositive("");
      setNegative("");
    }
  };

  const applyModelDefaults = () => {
    const model = MODELS[selectedModel];
    if (model.prefix && !positive.includes(model.prefix)) {
      setPositive(model.prefix + positive);
    }
    if (model.defaultNeg) {
      setNegative(model.defaultNeg);
    }
  };

  const wrapSelection = (wrapper: string) => {
    const textarea = document.getElementById('positive-input') as HTMLTextAreaElement | null;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const sel = positive.substring(start, end);

    if (!sel) return;

    let replacement = `(${sel}:${wrapper})`;
    if (wrapper === '()') replacement = `(${sel})`;
    if (wrapper === '{}') replacement = `{${sel}}`;

    const newText = positive.substring(0, start) + replacement + positive.substring(end);
    setPositive(newText);
  };

  const toggleSection = (key: string) => {
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const applyGuideTemplate = (guide: GuideDef) => {
    setSelectedModel(guide.model);
    setPositive(guide.prompt);
    setNegative(guide.negative);
    if (guide.resolution !== 'N/A') {
      setResolution(guide.resolution);
    }
  };

  const randomizeSeed = () => {
    setSeed(Math.floor(Math.random() * 1000000000000));
  };

  // Wildcard builder handlers
  const insertWildcard = () => {
    const validOptions = wildcardOptions.map(o => o.trim()).filter(Boolean);
    if (validOptions.length < 2) return;
    const expr = `{${validOptions.join('|')}}`;
    setPositive(prev => {
      const trimmed = prev.trim();
      if (trimmed === '') return expr;
      return trimmed.endsWith(',') ? `${trimmed} ${expr}` : `${trimmed}, ${expr}`;
    });
    setWildcardOptions(['', '']);
  };

  const handleResolvePreview = () => {
    setResolvedPreview(resolveWildcards(positive));
  };

  const wildcardCount = countWildcards(positive);
  const showBooruTags = selectedModel === 'PONY' || selectedModel === 'Illustrious';

  // Filter booru categories by search
  const filteredBooruCategories = Object.entries(BOORU_CATEGORIES).reduce<Record<string, CategoryDef>>(
    (acc, [key, cat]) => {
      if (!booruSearch.trim()) {
        acc[key] = cat;
      } else {
        const query = booruSearch.toLowerCase().trim();
        const filtered = cat.tags.filter(t => t.toLowerCase().includes(query));
        if (filtered.length > 0) {
          acc[key] = { ...cat, tags: filtered };
        }
      }
      return acc;
    }, {}
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 font-sans selection:bg-indigo-500/30">

      {/* HEADER */}
      <header className="border-b border-slate-800 bg-slate-900/50 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Wand2 className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-100 leading-tight">ComfyPrompt Architect</h1>
              <p className="text-xs text-slate-500">Workflow Assistant</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 bg-slate-800 rounded-full px-1 p-1 border border-slate-700">
              {Object.keys(MODELS).map(m => (
                <button
                  key={m}
                  onClick={() => setSelectedModel(m)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                    selectedModel === m
                      ? 'bg-indigo-600 text-white shadow-lg'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <button
              onClick={clearPrompts}
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-full transition-colors"
              title="Clear All"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT COLUMN: Controls & Tags */}
        <div className="lg:col-span-4 space-y-6">

          {/* Model Info Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-indigo-400 font-semibold text-sm">Target: {MODELS[selectedModel].name}</h3>
              <button onClick={applyModelDefaults} className="text-xs bg-indigo-900/50 text-indigo-300 px-2 py-1 rounded border border-indigo-500/30 hover:bg-indigo-900 transition-colors">
                Apply Defaults
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">{MODELS[selectedModel].description}</p>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-400 mb-1 block">Recommended Aspect Ratio</label>
                <select
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {MODELS[selectedModel].resolutions.map(res => (
                    <option key={res} value={res}>{res}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400 mb-1 block">Model Boosters</label>
                <div className="flex flex-wrap gap-1.5">
                  {MODELS[selectedModel].boosters.map(tag => (
                    <button
                      key={tag}
                      onClick={() => handleAddTag(tag)}
                      className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 rounded-md text-slate-300 transition-colors"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Workflow Guides */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <h3 className="text-emerald-400 font-semibold text-sm flex items-center gap-2 mb-3">
              <BookOpen size={16} /> Workflow Guides
            </h3>
            <div className="space-y-2">
              {GUIDES.map(guide => (
                <div key={guide.id} className="border border-slate-700/50 rounded-lg bg-slate-800/30 overflow-hidden">
                  <button
                    onClick={() => toggleSection(`guide-${guide.id}`)}
                    className="w-full flex items-center justify-between p-3 text-slate-200 hover:bg-slate-700/30 transition-colors"
                  >
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <span className="text-emerald-400">{guide.icon}</span>
                      {guide.title}
                    </div>
                    {openSections[`guide-${guide.id}`] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  {openSections[`guide-${guide.id}`] && (
                    <div className="p-3 border-t border-slate-700/50 bg-slate-900/20 space-y-2">
                      <p className="text-xs text-slate-400">{guide.description}</p>
                      <div className="text-xs">
                        <span className="text-slate-500 font-medium">Model: </span>
                        <span className="text-indigo-300">{guide.model}</span>
                      </div>
                      <div className="text-xs">
                        <span className="text-slate-500 font-medium">Nodes: </span>
                        <span className="text-slate-400">{guide.nodes}</span>
                      </div>
                      <div className="text-xs">
                        <span className="text-slate-500 font-medium">Prompt: </span>
                        <code className="text-emerald-300/80 bg-slate-800 px-1 rounded break-all">{guide.prompt}</code>
                      </div>
                      {guide.negative && (
                        <div className="text-xs">
                          <span className="text-slate-500 font-medium">Negative: </span>
                          <code className="text-red-300/80 bg-slate-800 px-1 rounded break-all">{guide.negative}</code>
                        </div>
                      )}
                      <button
                        onClick={() => applyGuideTemplate(guide)}
                        className="mt-1 text-xs px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-medium transition-colors"
                      >
                        Apply Template
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Wildcard Builder */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <h3 className="text-amber-400 font-semibold text-sm flex items-center gap-2 mb-3">
              <Shuffle size={16} /> Wildcard Builder
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Build <code className="bg-slate-800 px-1 rounded text-amber-300">{'{option1|option2|option3}'}</code> expressions. One random option is picked each generation.
            </p>

            <div className="space-y-2 mb-3">
              {wildcardOptions.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...wildcardOptions];
                      next[i] = e.target.value;
                      setWildcardOptions(next);
                    }}
                    placeholder={`Option ${i + 1}`}
                    className="flex-1 bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  {wildcardOptions.length > 2 && (
                    <button
                      onClick={() => setWildcardOptions(prev => prev.filter((_, idx) => idx !== i))}
                      className="text-slate-500 hover:text-red-400 text-xs"
                    >
                      &times;
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setWildcardOptions(prev => [...prev, ''])}
                className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-slate-400 transition-colors"
              >
                + Option
              </button>
              <button
                onClick={insertWildcard}
                disabled={wildcardOptions.filter(o => o.trim()).length < 2}
                className="text-xs px-3 py-1 bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded font-medium transition-colors"
              >
                Insert into Prompt
              </button>
            </div>

            {wildcardOptions.filter(o => o.trim()).length >= 2 && (
              <div className="mt-3 text-xs text-slate-400">
                Preview: <code className="bg-slate-800 px-1.5 py-0.5 rounded text-amber-300">
                  {`{${wildcardOptions.map(o => o.trim()).filter(Boolean).join('|')}}`}
                </code>
              </div>
            )}
          </div>

          {/* Booru Tags (Pony / Illustrious only) */}
          {showBooruTags && (
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 px-1">Booru Tags</h3>

              <div className="relative mb-3">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={booruSearch}
                  onChange={(e) => setBooruSearch(e.target.value)}
                  placeholder="Search booru tags..."
                  className="w-full bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {Object.entries(filteredBooruCategories).map(([key, data]) => (
                <Section
                  key={`booru-${key}`}
                  title={data.title}
                  icon={data.icon}
                  isOpen={!!openSections[`booru-${key}`]}
                  toggle={() => toggleSection(`booru-${key}`)}
                >
                  <div className="flex flex-wrap gap-2">
                    {data.tags.map(tag => (
                      <button
                        key={tag}
                        onClick={() => handleAddTag(tag)}
                        className="text-xs px-2.5 py-1.5 bg-slate-800 hover:bg-indigo-600 hover:text-white border border-slate-700 hover:border-indigo-500 rounded-md text-slate-400 transition-all text-left"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </Section>
              ))}

              {booruSearch.trim() && Object.keys(filteredBooruCategories).length === 0 && (
                <p className="text-xs text-slate-500 px-1 py-2">No tags match "{booruSearch}"</p>
              )}
            </div>
          )}

          {/* Tag Categories */}
          <div className="space-y-1">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 px-1">Tag Library</h3>

            {Object.entries(CATEGORIES).map(([key, data]) => (
              <Section
                key={key}
                title={data.title}
                icon={data.icon}
                isOpen={!!openSections[key]}
                toggle={() => toggleSection(key)}
              >
                <div className="flex flex-wrap gap-2">
                  {data.tags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => handleAddTag(tag)}
                      className="text-xs px-2.5 py-1.5 bg-slate-800 hover:bg-indigo-600 hover:text-white border border-slate-700 hover:border-indigo-500 rounded-md text-slate-400 transition-all text-left"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </Section>
            ))}
          </div>

          {/* Seed Generator */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-400">
              <Settings size={16} />
              <span className="text-sm">Seed</span>
            </div>
            <div className="flex items-center gap-2">
              <code className="text-xs bg-black/30 px-2 py-1 rounded text-indigo-300 font-mono">
                {seed === -1 ? 'Random (-1)' : seed}
              </code>
              <button onClick={randomizeSeed} className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors">
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Builder */}
        <div className="lg:col-span-8 flex flex-col gap-6">

          {/* Positive Prompt */}
          <div className="flex-1 flex flex-col min-h-[300px]">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-green-400 flex items-center gap-2">
                <Plus size={16} /> Positive Prompt
                {wildcardCount > 0 && (
                  <span className="ml-2 text-xs bg-amber-600/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full font-normal flex items-center gap-1">
                    <Shuffle size={12} />
                    {wildcardCount} wildcard{wildcardCount !== 1 ? 's' : ''}
                  </span>
                )}
              </label>
              <div className="flex items-center gap-1">
                <span className="text-xs text-slate-500 mr-2">Weight:</span>
                <button onClick={() => wrapSelection('1.1')} className="px-2 py-0.5 text-xs bg-slate-800 border border-slate-700 rounded hover:bg-slate-700 text-slate-300" title="Multiply weight by 1.1">(1.1)</button>
                <button onClick={() => wrapSelection('0.9')} className="px-2 py-0.5 text-xs bg-slate-800 border border-slate-700 rounded hover:bg-slate-700 text-slate-300" title="Multiply weight by 0.9">(0.9)</button>
              </div>
            </div>

            <div className="relative flex-1 group">
              <textarea
                id="positive-input"
                value={positive}
                onChange={(e) => setPositive(e.target.value)}
                placeholder={`Describe your image here...\nExample: A futuristic city, neon lights, (cyberpunk:1.2), masterpiece...\n\nTip: Use {option1|option2} for random wildcard selection`}
                className="w-full h-full min-h-[250px] p-4 bg-slate-900 border border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-200 resize-none font-mono text-sm leading-relaxed"
              />
              <button
                onClick={() => handleCopy(positive, 'pos')}
                className="absolute top-3 right-3 p-2 bg-slate-800/80 backdrop-blur rounded-lg text-slate-400 hover:text-white border border-slate-700 opacity-0 group-hover:opacity-100 transition-all"
              >
                {copied === 'pos' ? <span className="text-green-400 text-xs font-bold">Copied!</span> : <Copy size={16} />}
              </button>
              <div className="absolute bottom-3 right-3 text-xs text-slate-600 pointer-events-none">
                {positive.length} chars
              </div>
            </div>

            {/* Resolve Preview */}
            {wildcardCount > 0 && (
              <div className="mt-2">
                <button
                  onClick={handleResolvePreview}
                  className="flex items-center gap-2 text-xs px-3 py-1.5 bg-amber-600/20 hover:bg-amber-600/30 text-amber-400 border border-amber-500/30 rounded-lg transition-colors"
                >
                  <Eye size={14} />
                  Resolve Preview
                </button>
                {resolvedPreview !== null && (
                  <div className="mt-2 p-3 bg-slate-900 border border-amber-500/20 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-amber-400">Resolved Output (random)</span>
                      <div className="flex gap-2">
                        <button
                          onClick={handleResolvePreview}
                          className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                        >
                          <RefreshCw size={12} /> Re-roll
                        </button>
                        <button
                          onClick={() => handleCopy(resolvedPreview, 'resolved')}
                          className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                        >
                          <Copy size={12} /> {copied === 'resolved' ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 font-mono leading-relaxed">{resolvedPreview}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Negative Prompt */}
          <div className="flex-none h-40 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-red-400 flex items-center gap-2">
                <span className="text-xl leading-none">-</span> Negative Prompt
              </label>
              <button
                onClick={() => setNegative(MODELS[selectedModel].defaultNeg || "")}
                className="text-xs text-slate-500 hover:text-slate-300 underline decoration-dotted"
              >
                Load Model Default
              </button>
            </div>

            <div className="relative flex-1 group">
              <textarea
                value={negative}
                onChange={(e) => setNegative(e.target.value)}
                placeholder="Elements to exclude..."
                className="w-full h-full p-4 bg-slate-900 border border-slate-700 rounded-xl focus:ring-2 focus:ring-red-500/50 focus:border-transparent text-slate-200 resize-none font-mono text-sm leading-relaxed"
              />
              <button
                onClick={() => handleCopy(negative, 'neg')}
                className="absolute top-3 right-3 p-2 bg-slate-800/80 backdrop-blur rounded-lg text-slate-400 hover:text-white border border-slate-700 opacity-0 group-hover:opacity-100 transition-all"
              >
                {copied === 'neg' ? <span className="text-green-400 text-xs font-bold">Copied!</span> : <Copy size={16} />}
              </button>
            </div>
          </div>

          {/* Final Output / Summary Bar */}
          <div className="bg-gradient-to-r from-indigo-900/30 to-purple-900/30 border border-indigo-500/20 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <Monitor size={16} />
                <span>{resolution}</span>
              </div>
              <div className="w-px h-4 bg-slate-700"></div>
              <div className="flex items-center gap-2">
                <Settings size={16} />
                <span>Steps: 20-30 (Rec.)</span>
              </div>
              <div className="w-px h-4 bg-slate-700"></div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-300">CFG:</span>
                <span>{selectedModel === 'SDXL' ? '5.0 - 7.0' : '7.0 - 8.0'}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors shadow-lg shadow-indigo-900/20"
                onClick={() => {
                    const fullData = {
                        positive,
                        negative,
                        width: parseInt(resolution.split('x')[0]),
                        height: parseInt(resolution.split('x')[1]),
                        seed,
                        model: selectedModel
                    };
                    navigator.clipboard.writeText(JSON.stringify(fullData, null, 2));
                    alert("Copied raw JSON to clipboard! (Useful for custom Comfy nodes)");
                }}
              >
                <Share2 size={16} />
                Copy JSON
              </button>
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-6 text-center text-xs text-slate-600">
        <p>Optimized for ComfyUI Workflows. Supports SD 1.5, SDXL, Pony, and SD 3.5.</p>
        <p className="mt-1">Generated prompts can be pasted directly into CLIP Text Encode nodes.</p>
      </footer>
    </div>
  );
}
