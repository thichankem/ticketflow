"""
Star & Artist Asset Generator
Generates 100 unique artist/star avatars (500x500 SVG) and 100 panoramic wallpapers (1920x1080 SVG).
Conforms 100% to project rules: Zero Regex, Zero Ternary, Zero NotebookLM.
"""

import os
import json
import math

AVATARS_DEST_1 = r"d:\Desktop\GitHub\ticketflow\frontend\public\images\stars\avatars"
WALLPAPERS_DEST_1 = r"d:\Desktop\GitHub\ticketflow\frontend\public\images\stars\wallpapers"
AVATARS_DEST_2 = r"d:\Desktop\GitHub\ticketflow\generated_assets\stars\avatars"
WALLPAPERS_DEST_2 = r"d:\Desktop\GitHub\ticketflow\generated_assets\stars\wallpapers"
CATALOG_PATH = r"d:\Desktop\GitHub\ticketflow\frontend\public\images\stars\stars_asset_catalog.json"

for d in [AVATARS_DEST_1, WALLPAPERS_DEST_1, AVATARS_DEST_2, WALLPAPERS_DEST_2]:
    os.makedirs(d, exist_ok=True)

# 10 Distinct Color Palettes for Avatars & Wallpapers
PALETTES = [
    {
        "name": "Emerald Aurora",
        "primary": "#10B981",
        "secondary": "#0D9488",
        "accent": "#34D399",
        "bg_start": "#064E3B",
        "bg_mid": "#022C22",
        "bg_end": "#041B15",
        "glow": "rgba(16, 185, 129, 0.4)",
    },
    {
        "name": "Cyberpunk Neon",
        "primary": "#EC4899",
        "secondary": "#8B5CF6",
        "accent": "#06B6D4",
        "bg_start": "#31103F",
        "bg_mid": "#190829",
        "bg_end": "#0B0217",
        "glow": "rgba(236, 72, 153, 0.4)",
    },
    {
        "name": "Electric Indigo",
        "primary": "#6366F1",
        "secondary": "#3B82F6",
        "accent": "#93C5FD",
        "bg_start": "#1E1B4B",
        "bg_mid": "#0F172A",
        "bg_end": "#030712",
        "glow": "rgba(99, 102, 241, 0.4)",
    },
    {
        "name": "Sunset Fire",
        "primary": "#F97316",
        "secondary": "#EF4444",
        "accent": "#FDE047",
        "bg_start": "#451A03",
        "bg_mid": "#1C0A00",
        "bg_end": "#0C0400",
        "glow": "rgba(249, 115, 22, 0.4)",
    },
    {
        "name": "Deep Space Purple",
        "primary": "#A855F7",
        "secondary": "#6D28D9",
        "accent": "#E9D5FF",
        "bg_start": "#3B0764",
        "bg_mid": "#1E0438",
        "bg_end": "#0B0014",
        "glow": "rgba(168, 85, 247, 0.4)",
    },
    {
        "name": "Golden Spotlight",
        "primary": "#EAB308",
        "secondary": "#D97706",
        "accent": "#FEF08A",
        "bg_start": "#422006",
        "bg_mid": "#1C0F02",
        "bg_end": "#0A0501",
        "glow": "rgba(234, 179, 8, 0.4)",
    },
    {
        "name": "Crimson Rocker",
        "primary": "#E11D48",
        "secondary": "#9F1239",
        "accent": "#FDA4AF",
        "bg_start": "#4C0519",
        "bg_mid": "#24000B",
        "bg_end": "#110005",
        "glow": "rgba(225, 29, 72, 0.4)",
    },
    {
        "name": "Cyan Synthwave",
        "primary": "#06B6D4",
        "secondary": "#0284C7",
        "accent": "#67E8F9",
        "bg_start": "#083344",
        "bg_mid": "#051D29",
        "bg_end": "#010A10",
        "glow": "rgba(6, 182, 212, 0.4)",
    },
    {
        "name": "Velvet Midnight",
        "primary": "#818CF8",
        "secondary": "#C084FC",
        "accent": "#F472B6",
        "bg_start": "#1E1E38",
        "bg_mid": "#101026",
        "bg_end": "#050512",
        "glow": "rgba(129, 140, 248, 0.4)",
    },
    {
        "name": "Platinum Acoustic",
        "primary": "#14B8A6",
        "secondary": "#065F46",
        "accent": "#99F6E4",
        "bg_start": "#132D29",
        "bg_mid": "#0A1B19",
        "bg_end": "#030B09",
        "glow": "rgba(20, 184, 166, 0.4)",
    },
]

ARCHETYPES = [
    {
        "id": "guitarist",
        "title": "Electric Guitarist",
        "genre": "Rock & Alternative",
        "desc": "Phong cách Rocker cuồng nhiệt với đàn guitar điện và tia chớp sân khấu",
    },
    {
        "id": "dj",
        "title": "Electronic DJ & Producer",
        "genre": "EDM & House",
        "desc": "Nhà sản xuất âm nhạc với tai nghe kiểm âm và bàn xoay đĩa vinyl",
    },
    {
        "id": "rapper",
        "title": "Hip-hop MC / Rapper",
        "genre": "Rap & Trap",
        "desc": "Rapper cá tính với kính râm thời thượng, micro phòng thu và dây chuyền phong cách",
    },
    {
        "id": "vocalist",
        "title": "Pop Ballad Vocalist",
        "genre": "Pop & Ballad",
        "desc": "Giọng ca truyền cảm hứng cùng micro cổ điển và ánh sáng hào quang lung linh",
    },
    {
        "id": "synthwave",
        "title": "Synthwave Cyber Artist",
        "genre": "Synthwave & Retrowave",
        "desc": "Nghệ sĩ điện tử phong cách retro tương lai cùng lưới neon và kính thực tế ảo",
    },
    {
        "id": "folk",
        "title": "Acoustic Folk Bard",
        "genre": "Indie & Folk",
        "desc": "Nghệ sĩ mộc mạc với guitar thùng, rừng thông hoàng hôn và giai điệu tự sự",
    },
    {
        "id": "jazz",
        "title": "Smooth Jazz Saxophonist",
        "genre": "Jazz & Soul",
        "desc": "Nghệ sĩ kèn saxophone cổ điển với tông màu hoàng hôn ấm áp và quán lounge",
    },
    {
        "id": "classical",
        "title": "Symphony Virtuoso",
        "genre": "Classical & Orchestra",
        "desc": "Nghệ sĩ vĩ cầm đại hòa nhạc với cây đàn violin và khuôn nhạc uốn lượn",
    },
    {
        "id": "diva",
        "title": "Glam Pop Diva",
        "genre": "Dance Pop & R&B",
        "desc": "Nữ hoàng sân khấu với vương miện hào quang, kính thời trang và ánh đèn pha",
    },
    {
        "id": "producer",
        "title": "Festival Event Producer",
        "genre": "Đại nhạc hội & Tổ chức sự kiện",
        "desc": "Nhà sản xuất đại nhạc hội quốc tế với kiến trúc sân khấu và biểu trưng uy tín",
    },
]

WALLPAPER_THEMES = [
    {
        "title": "Mega Stadium Live Stage",
        "mood": "Đại nhạc hội Sân vận động 50.000 khán giả",
        "type": "stadium",
    },
    {
        "title": "Retro Cyberpunk Neon Grid",
        "mood": "Lễ hội Retrowave ánh neon tím hồng rực rỡ",
        "type": "cyberpunk",
    },
    {
        "title": "Acoustic Sunset Pine Forest",
        "mood": "Đêm nhạc hoàng hôn đồi thông lãng mạn",
        "type": "acoustic",
    },
    {
        "title": "Tropical Ocean EDM Rave",
        "mood": "Đại tiệc âm nhạc điện tử bãi biển nhiệt đới",
        "type": "ocean_edm",
    },
    {
        "title": "Underground Indie Rock Arena",
        "mood": "Sân khấu nhạc Rock bùng nổ năng lượng góc phố",
        "type": "rock_club",
    },
    {
        "title": "Velvet Midnight Jazz Lounge",
        "mood": "Không gian phòng trà Jazz cổ điển ấm cúng",
        "type": "jazz_lounge",
    },
    {
        "title": "Futuristic Tech & AI Arena",
        "mood": "Hội nghị công nghệ và trình diễn ánh sáng laser tương lai",
        "type": "tech_arena",
    },
    {
        "title": "Galaxy Starlight Amphitheater",
        "mood": "Nhà hát ngoài trời dưới bầu trời dải ngân hà ngập tràn sao",
        "type": "galaxy",
    },
    {
        "title": "Golden Grand Symphony Hall",
        "mood": "Khán phòng hòa nhạc hoàng gia mái vòm dát vàng lộng lẫy",
        "type": "symphony",
    },
    {
        "title": "Urban Rooftop Sunset Acoustic",
        "mood": "Đêm nhạc mộc trên tầng thượng ngắm hoàng hôn thành phố",
        "type": "rooftop",
    },
]

def make_avatar_svg(index, archetype, palette):
    """Generates a rich 500x500 Avatar SVG"""
    p_name = palette["name"]
    c_prim = palette["primary"]
    c_sec = palette["secondary"]
    c_acc = palette["accent"]
    bg1 = palette["bg_start"]
    bg2 = palette["bg_mid"]
    bg3 = palette["bg_end"]

    arch_id = archetype["id"]
    title = archetype["title"]
    genre = archetype["genre"]
    code_str = f"STAR-{index:03d}"

    # Build unique internal artwork based on archetype
    center_art = ""
    if arch_id == "guitarist":
        center_art = f"""
        <!-- Electric Guitar Body & Neck -->
        <g transform="translate(250, 250) rotate({(index * 7) % 30 - 15})">
            <path d="M-60,70 C-90,30 -80,-30 -30,-60 C-20,-70 20,-70 30,-60 C80,-30 90,30 60,70 C40,95 -40,95 -60,70 Z" fill="{c_prim}" opacity="0.9" />
            <path d="M-40,60 C-65,30 -55,-15 -20,-40 C-10,-48 10,-48 20,-40 C55,-15 65,30 40,60 C25,78 -25,78 -40,60 Z" fill="{c_sec}" />
            <circle cx="0" cy="15" r="24" fill="{bg3}" stroke="{c_acc}" stroke-width="3" />
            <!-- Guitar Neck -->
            <rect x="-8" y="-180" width="16" height="130" rx="4" fill="#334155" stroke="{c_acc}" stroke-width="2" />
            <!-- Headstock -->
            <path d="M-12,-180 L12,-180 L16,-220 L-16,-220 Z" fill="{c_prim}" stroke="{c_acc}" stroke-width="2" />
            <!-- Tuning pegs -->
            <circle cx="-20" cy="-210" r="4" fill="{c_acc}" />
            <circle cx="-20" cy="-198" r="4" fill="{c_acc}" />
            <circle cx="-20" cy="-186" r="4" fill="{c_acc}" />
            <circle cx="20" cy="-210" r="4" fill="{c_acc}" />
            <circle cx="20" cy="-198" r="4" fill="{c_acc}" />
            <circle cx="20" cy="-186" r="4" fill="{c_acc}" />
            <!-- Lightning sparks -->
            <polygon points="-70,-20 -50,-20 -55,10 -35,10 -60,50 -50,20 -65,20" fill="{c_acc}" opacity="0.85" />
            <polygon points="70,-20 50,-20 55,10 35,10 60,50 50,20 65,20" fill="{c_acc}" opacity="0.85" />
        </g>
        """
    elif arch_id == "dj":
        center_art = f"""
        <!-- Studio DJ Headphones & Vinyl -->
        <g transform="translate(250, 245)">
            <!-- Turntable Vinyl Platter -->
            <circle cx="0" cy="20" r="115" fill="#0A0E17" stroke="{c_sec}" stroke-width="6" />
            <circle cx="0" cy="20" r="90" fill="none" stroke="#1E293B" stroke-width="3" stroke-dasharray="8,6" />
            <circle cx="0" cy="20" r="65" fill="none" stroke="{c_prim}" stroke-width="2" opacity="0.6" />
            <circle cx="0" cy="20" r="40" fill="{c_prim}" opacity="0.9" />
            <circle cx="0" cy="20" r="14" fill="{bg3}" stroke="{c_acc}" stroke-width="3" />
            <!-- Headphone Band -->
            <path d="M-95,-10 C-95,-130 95,-130 95,-10" fill="none" stroke="{c_acc}" stroke-width="14" stroke-linecap="round" />
            <path d="M-80,-20 C-80,-115 80,-115 80,-20" fill="none" stroke="{c_prim}" stroke-width="4" stroke-linecap="round" />
            <!-- Earcups -->
            <rect x="-122" y="-35" width="34" height="65" rx="16" fill="{c_prim}" stroke="{c_acc}" stroke-width="4" />
            <rect x="88" y="-35" width="34" height="65" rx="16" fill="{c_prim}" stroke="{c_acc}" stroke-width="4" />
            <!-- Audio Waves Equalizer -->
            <rect x="-45" y="80" width="8" height="28" rx="4" fill="{c_acc}" />
            <rect x="-30" y="70" width="8" height="38" rx="4" fill="{c_prim}" />
            <rect x="-15" y="60" width="8" height="48" rx="4" fill="{c_acc}" />
            <rect x="0" y="55" width="8" height="53" rx="4" fill="{c_prim}" />
            <rect x="15" y="62" width="8" height="46" rx="4" fill="{c_acc}" />
            <rect x="30" y="72" width="8" height="36" rx="4" fill="{c_prim}" />
            <rect x="45" y="82" width="8" height="26" rx="4" fill="{c_acc}" />
        </g>
        """
    elif arch_id == "rapper":
        center_art = f"""
        <!-- Street Hip Hop Mic & Shades & Chain -->
        <g transform="translate(250, 240)">
            <!-- Golden Cuban Chain -->
            <path d="M-85,-20 C-60,110 60,110 85,-20" fill="none" stroke="{c_acc}" stroke-width="12" stroke-linecap="round" stroke-dasharray="14,6" />
            <!-- Dark Sunglasses -->
            <path d="M-70,-60 L-10,-60 L-18,-30 L-62,-30 Z" fill="{bg3}" stroke="{c_prim}" stroke-width="4" />
            <path d="M10,-60 L70,-60 L62,-30 L18,-30 Z" fill="{bg3}" stroke="{c_prim}" stroke-width="4" />
            <line x1="-10" y1="-50" x2="10" y2="-50" stroke="{c_prim}" stroke-width="5" />
            <!-- Lens reflection -->
            <line x1="-58" y1="-55" x2="-22" y2="-35" stroke="{c_acc}" stroke-width="2" opacity="0.8" />
            <line x1="22" y1="-55" x2="58" y2="-35" stroke="{c_acc}" stroke-width="2" opacity="0.8" />
            <!-- Microphone -->
            <g transform="translate(0, 30)">
                <rect x="-24" y="-55" width="48" height="70" rx="24" fill="{c_sec}" stroke="{c_acc}" stroke-width="4" />
                <line x1="-24" y1="-30" x2="24" y2="-30" stroke="{c_acc}" stroke-width="3" />
                <line x1="-24" y1="-10" x2="24" y2="-10" stroke="{c_acc}" stroke-width="3" />
                <rect x="-10" y="15" width="20" height="60" rx="5" fill="#334155" stroke="{c_acc}" stroke-width="2" />
                <!-- Soundburst stars -->
                <polygon points="-50,-30 -40,-35 -45,-25" fill="{c_acc}" />
                <polygon points="50,-30 40,-35 45,-25" fill="{c_acc}" />
            </g>
        </g>
        """
    elif arch_id == "vocalist":
        center_art = f"""
        <!-- Vintage Studio Ribbon Mic & Starlight -->
        <g transform="translate(250, 240)">
            <!-- Outer Glow Rings -->
            <circle cx="0" cy="-20" r="105" fill="none" stroke="{c_prim}" stroke-width="2" opacity="0.4" stroke-dasharray="6,8" />
            <circle cx="0" cy="-20" r="85" fill="none" stroke="{c_acc}" stroke-width="3" opacity="0.7" />
            <!-- Shock Mount Ring -->
            <circle cx="0" cy="-20" r="62" fill="none" stroke="{c_acc}" stroke-width="6" />
            <!-- Vintage Ribbon Capsule -->
            <rect x="-28" y="-70" width="56" height="100" rx="28" fill="{c_sec}" stroke="{c_prim}" stroke-width="4" />
            <line x1="-26" y1="-20" x2="26" y2="-20" stroke="{c_acc}" stroke-width="3" />
            <line x1="-26" y1="-40" x2="26" y2="-40" stroke="{c_acc}" stroke-width="2" />
            <line x1="-26" y1="0" x2="26" y2="0" stroke="{c_acc}" stroke-width="2" />
            <!-- Stem & Stand -->
            <rect x="-8" y="30" width="16" height="80" rx="4" fill="#475569" stroke="{c_acc}" stroke-width="2" />
            <!-- Musical notes -->
            <path d="M-80,-60 L-70,-60 L-70,-30 A8,8 0 1,1 -78,-38 L-78,-55 Z" fill="{c_acc}" />
            <path d="M70,-70 L80,-70 L80,-40 A8,8 0 1,1 72,-48 L72,-65 Z" fill="{c_acc}" />
        </g>
        """
    elif arch_id == "synthwave":
        center_art = f"""
        <!-- Synthwave Sunset & Neon Cyber Visor -->
        <g transform="translate(250, 240)">
            <!-- Neon Half Sun -->
            <path d="M-80,0 A80,80 0 0,1 80,0 Z" fill="{c_prim}" />
            <line x1="-75" y1="-15" x2="75" y2="-15" stroke="{bg2}" stroke-width="5" />
            <line x1="-65" y1="-32" x2="65" y2="-32" stroke="{bg2}" stroke-width="6" />
            <line x1="-50" y1="-50" x2="50" y2="-50" stroke="{bg2}" stroke-width="7" />
            <!-- Perspective Grid Floor -->
            <path d="M-110,10 L110,10 L140,80 L-140,80 Z" fill="{bg3}" stroke="{c_sec}" stroke-width="2" />
            <line x1="-125" y1="45" x2="125" y2="45" stroke="{c_acc}" stroke-width="2" />
            <line x1="0" y1="10" x2="0" y2="80" stroke="{c_acc}" stroke-width="2" />
            <line x1="-40" y1="10" x2="-70" y2="80" stroke="{c_acc}" stroke-width="2" />
            <line x1="40" y1="10" x2="70" y2="80" stroke="{c_acc}" stroke-width="2" />
            <!-- Cyber Visor -->
            <polygon points="-60,-10 60,-10 50,15 -50,15" fill="{c_acc}" opacity="0.9" stroke="{c_prim}" stroke-width="3" />
        </g>
        """
    elif arch_id == "folk":
        center_art = f"""
        <!-- Acoustic Guitar & Pine Sunset -->
        <g transform="translate(250, 240)">
            <!-- Sunset disc -->
            <circle cx="0" cy="-20" r="85" fill="{c_sec}" opacity="0.8" />
            <!-- Pine trees silhouette -->
            <polygon points="-80,40 -65,-10 -50,40" fill="{bg3}" />
            <polygon points="-50,40 -35,-25 -20,40" fill="{bg2}" />
            <polygon points="50,40 65,-10 80,40" fill="{bg3}" />
            <polygon points="20,40 35,-25 50,40" fill="{bg2}" />
            <!-- Acoustic Guitar Silhouette -->
            <path d="M-35,65 C-55,40 -50,0 -20,-15 C-12,-20 12,-20 20,-15 C50,0 55,40 35,65 C20,80 -20,80 -35,65 Z" fill="{c_prim}" stroke="{c_acc}" stroke-width="3" />
            <circle cx="0" cy="25" r="16" fill="{bg3}" stroke="{c_acc}" stroke-width="2" />
            <!-- Acoustic Neck -->
            <rect x="-6" y="-80" width="12" height="70" rx="3" fill="#334155" stroke="{c_acc}" stroke-width="2" />
        </g>
        """
    elif arch_id == "jazz":
        center_art = f"""
        <!-- Saxophone & Jazz Atmosphere -->
        <g transform="translate(250, 240)">
            <!-- Golden Saxophone Bell & Body -->
            <path d="M-20,-80 C-20,-50 -25,-10 -15,30 C-5,65 30,75 50,55 C65,40 60,10 40,5 C30,3 25,12 30,22 C35,30 30,42 20,42 C8,42 2,25 0,-10 C-2,-45 0,-75 -5,-80 Z" fill="{c_prim}" stroke="{c_acc}" stroke-width="4" />
            <!-- Large Bell Flare -->
            <ellipse cx="48" cy="22" rx="26" ry="18" fill="{c_sec}" stroke="{c_acc}" stroke-width="4" transform="rotate(-25, 48, 22)" />
            <ellipse cx="50" cy="22" rx="14" ry="9" fill="{bg3}" />
            <!-- Sound Waves radiating from Bell -->
            <path d="M75,10 C90,15 95,30 85,45" fill="none" stroke="{c_acc}" stroke-width="3" stroke-linecap="round" />
            <path d="M88,0 C108,8 115,35 98,58" fill="none" stroke="{c_prim}" stroke-width="3" stroke-linecap="round" />
            <!-- Keys -->
            <circle cx="-12" cy="-40" r="5" fill="{c_acc}" />
            <circle cx="-10" cy="-20" r="5" fill="{c_acc}" />
            <circle cx="-8" cy="0" r="5" fill="{c_acc}" />
        </g>
        """
    elif arch_id == "classical":
        center_art = f"""
        <!-- Classical Violin & Grand Notes -->
        <g transform="translate(250, 240) rotate(15)">
            <!-- Violin Body -->
            <path d="M-30,-70 C-50,-50 -45,-25 -25,-15 C-40,-5 -40,25 -25,45 C-15,60 15,60 25,45 C40,25 40,-5 25,-15 C45,-25 50,-50 30,-70 C15,-80 -15,-80 -30,-70 Z" fill="{c_prim}" stroke="{c_acc}" stroke-width="4" />
            <!-- F-Holes -->
            <path d="M-18,-15 C-12,-10 -12,5 -18,10" fill="none" stroke="{bg3}" stroke-width="3" stroke-linecap="round" />
            <path d="M18,-15 C12,-10 12,5 18,10" fill="none" stroke="{bg3}" stroke-width="3" stroke-linecap="round" />
            <!-- Bridge & Fingerboard -->
            <rect x="-6" y="-120" width="12" height="110" rx="3" fill="#1E293B" stroke="{c_acc}" stroke-width="2" />
            <rect x="-10" y="2" width="20" height="5" fill="{c_acc}" />
            <!-- Bow crossing -->
            <line x1="-90" y1="15" x2="90" y2="-15" stroke="{c_acc}" stroke-width="3" stroke-linecap="round" />
        </g>
        """
    elif arch_id == "diva":
        center_art = f"""
        <!-- Glam Diva Crown & Spotlight -->
        <g transform="translate(250, 240)">
            <!-- Radiant Halo Beams -->
            <circle cx="0" cy="-10" r="95" fill="none" stroke="{c_acc}" stroke-width="2" stroke-dasharray="8,6" opacity="0.7" />
            <!-- Crown -->
            <path d="M-55,-50 L-35,-20 L0,-70 L35,-20 L55,-50 L40,-5 L-40,-5 Z" fill="{c_acc}" stroke="{c_prim}" stroke-width="3" />
            <circle cx="-55" cy="-55" r="5" fill="{c_prim}" />
            <circle cx="0" cy="-75" r="6" fill="{c_prim}" />
            <circle cx="55" cy="-55" r="5" fill="{c_prim}" />
            <!-- Glam Sunglasses -->
            <path d="M-55,10 C-55,35 -20,35 -15,10 Z" fill="{bg3}" stroke="{c_prim}" stroke-width="4" />
            <path d="M15,10 C20,35 55,35 55,10 Z" fill="{bg3}" stroke="{c_prim}" stroke-width="4" />
            <line x1="-15" y1="14" x2="15" y2="14" stroke="{c_prim}" stroke-width="5" />
            <!-- Glam Lips -->
            <path d="M-22,50 C-10,44 10,44 22,50 C12,65 -12,65 -22,50 Z" fill="{c_prim}" />
        </g>
        """
    else:  # producer / organizer
        center_art = f"""
        <!-- Executive Event Producer Crest & Arena Dome -->
        <g transform="translate(250, 240)">
            <!-- Hexagonal Security Shield -->
            <polygon points="0,-100 85,-50 85,50 0,100 -85,50 -85,-50" fill="{bg2}" stroke="{c_acc}" stroke-width="6" />
            <polygon points="0,-80 68,-40 68,40 0,80 -68,40 -68,-40" fill="none" stroke="{c_prim}" stroke-width="3" opacity="0.8" />
            <!-- Stadium Arena Pillars -->
            <path d="M-50,30 L-50,-20 L-30,-35 L30,-35 L50,-20 L50,30 Z" fill="{c_sec}" stroke="{c_acc}" stroke-width="3" />
            <line x1="-30" y1="30" x2="-30" y2="-30" stroke="{c_acc}" stroke-width="3" />
            <line x1="0" y1="30" x2="0" y2="-35" stroke="{c_acc}" stroke-width="3" />
            <line x1="30" y1="30" x2="30" y2="-30" stroke="{c_acc}" stroke-width="3" />
            <!-- Golden Star Crest -->
            <polygon points="0,-12 4,-2 14,-2 6,4 9,14 0,8 -9,14 -6,4 -14,-2 -4,-2" fill="{c_acc}" />
        </g>
        """

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
  <defs>
    <!-- Background Linear Gradient -->
    <linearGradient id="bg_grad_{index}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{bg1}" />
      <stop offset="60%" stop-color="{bg2}" />
      <stop offset="100%" stop-color="{bg3}" />
    </linearGradient>

    <!-- Ring Accent Radial Gradient -->
    <radialGradient id="ring_grad_{index}" cx="50%" cy="50%" r="50%">
      <stop offset="70%" stop-color="{c_prim}" stop-opacity="0" />
      <stop offset="95%" stop-color="{c_prim}" stop-opacity="0.8" />
      <stop offset="100%" stop-color="{c_acc}" stop-opacity="1" />
    </radialGradient>

    <!-- Glowing Filter -->
    <filter id="glow_{index}" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>

  <!-- Background Base Canvas -->
  <rect width="500" height="500" rx="36" fill="url(#bg_grad_{index})" />

  <!-- Outer Stylized Radial Border -->
  <circle cx="250" cy="240" r="195" fill="none" stroke="{c_prim}" stroke-width="4" opacity="0.35" />
  <circle cx="250" cy="240" r="215" fill="none" stroke="{c_acc}" stroke-width="2" stroke-dasharray="12,8" opacity="0.6" />

  <!-- Dynamic Center Character Art -->
  {center_art}

  <!-- Lower Banner Ribbon & Identity Tag -->
  <g transform="translate(250, 435)">
    <rect x="-150" y="-24" width="300" height="42" rx="21" fill="{bg2}" stroke="{c_acc}" stroke-width="2.5" />
    <text x="0" y="3" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#FFFFFF" text-anchor="middle" letter-spacing="1">
      {code_str} • {title.upper()}
    </text>
  </g>

  <!-- Verified Icon Badge at Top-Right -->
  <g transform="translate(425, 65)">
    <circle cx="0" cy="0" r="20" fill="#10B981" stroke="#FFFFFF" stroke-width="3" />
    <path d="M-7,-1 L-2,5 L8,-6" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </g>
</svg>"""
    return svg

def make_wallpaper_svg(index, theme, palette):
    """Generates a rich 1920x1080 Panoramic Wallpaper SVG"""
    c_prim = palette["primary"]
    c_sec = palette["secondary"]
    c_acc = palette["accent"]
    bg1 = palette["bg_start"]
    bg2 = palette["bg_mid"]
    bg3 = palette["bg_end"]

    theme_type = theme["type"]
    theme_title = theme["title"]
    theme_mood = theme["mood"]
    code_str = f"WALLPAPER-{index:03d}"

    # Generate custom thematic landscape elements
    scene_art = ""
    if theme_type == "stadium":
        scene_art = f"""
        <!-- Stadium Overhead Trusses & Concert Spotlights -->
        <path d="M0,0 L1920,0 L1920,120 L0,120 Z" fill="#0B0F19" />
        <line x1="0" y1="120" x2="1920" y2="120" stroke="{c_sec}" stroke-width="6" />
        <!-- Truss Grids -->
        <path d="M100,0 L150,120 M200,0 L250,120 M300,0 L350,120 M400,0 L450,120 M500,0 L550,120 M1400,0 L1450,120 M1500,0 L1550,120 M1600,0 L1650,120 M1700,0 L1750,120 M1800,0 L1850,120" stroke="{c_acc}" stroke-width="2" opacity="0.4" />
        <!-- Massive Laser Spotlight Beams criss-crossing -->
        <polygon points="350,120 0,900 120,1080 400,120" fill="{c_prim}" opacity="0.25" />
        <polygon points="650,120 200,1080 380,1080 700,120" fill="{c_acc}" opacity="0.28" />
        <polygon points="960,120 800,1080 1120,1080 960,120" fill="{c_sec}" opacity="0.32" />
        <polygon points="1270,120 1540,1080 1720,1080 1220,120" fill="{c_acc}" opacity="0.28" />
        <polygon points="1570,120 1800,1080 1920,900 1520,120" fill="{c_prim}" opacity="0.25" />
        <!-- Huge Stage LED Screen in center -->
        <rect x="560" y="380" width="800" height="420" rx="24" fill="{bg2}" stroke="{c_prim}" stroke-width="8" />
        <circle cx="960" cy="590" r="140" fill="none" stroke="{c_acc}" stroke-width="4" stroke-dasharray="14,10" />
        <polygon points="960,510 1030,630 890,630" fill="{c_acc}" opacity="0.75" />
        <!-- Front Stage Deck -->
        <polygon points="380,800 1540,800 1720,1080 200,1080" fill="#05070D" stroke="{c_sec}" stroke-width="4" />
        <!-- Cheering Crowd Hands Silhouette in Foreground -->
        <g fill="#020408">
            <path d="M0,1080 L0,940 C80,920 140,960 220,930 C280,950 340,910 420,940 C500,900 580,950 680,920 C760,950 840,890 960,930 C1080,890 1160,950 1240,920 C1340,950 1420,900 1500,940 C1580,910 1640,950 1700,930 C1780,960 1840,920 1920,940 L1920,1080 Z" />
            <!-- Upraised Hands & Phones -->
            <rect x="180" y="870" width="14" height="60" rx="7" />
            <rect x="360" y="850" width="16" height="70" rx="8" />
            <rect x="520" y="860" width="14" height="65" rx="7" />
            <rect x="740" y="840" width="16" height="80" rx="8" />
            <rect x="940" y="830" width="20" height="90" rx="10" />
            <rect x="1140" y="840" width="16" height="80" rx="8" />
            <rect x="1380" y="850" width="18" height="75" rx="9" />
            <rect x="1600" y="865" width="15" height="65" rx="7" />
            <rect x="1780" y="875" width="14" height="60" rx="7" />
            <!-- Glowing Mobile Screen Dots in Crowd -->
            <circle cx="187" cy="860" r="5" fill="#FFFFFF" />
            <circle cx="368" cy="840" r="5" fill="{c_acc}" />
            <circle cx="748" cy="830" r="6" fill="#FFFFFF" />
            <circle cx="950" cy="818" r="6" fill="{c_prim}" />
            <circle cx="1148" cy="828" r="6" fill="#FFFFFF" />
            <circle cx="1389" cy="838" r="5" fill="{c_acc}" />
        </g>
        """
    elif theme_type == "cyberpunk":
        scene_art = f"""
        <!-- Cyberpunk Grid & Gigantic Neon Sun -->
        <circle cx="960" cy="540" r="320" fill="{c_prim}" opacity="0.9" />
        <line x1="640" y1="460" x2="1280" y2="460" stroke="{bg2}" stroke-width="14" />
        <line x1="680" y1="380" x2="1240" y2="380" stroke="{bg2}" stroke-width="18" />
        <line x1="740" y1="300" x2="1180" y2="300" stroke="{bg2}" stroke-width="22" />
        <!-- Skyscraper Cityscape Silhouettes -->
        <g fill="#070312">
            <rect x="120" y="440" width="90" height="340" />
            <rect x="230" y="380" width="110" height="400" />
            <rect x="360" y="480" width="80" height="300" />
            <rect x="460" y="320" width="130" height="460" />
            <polygon points="525,220 460,320 590,320" />
            <rect x="1330" y="320" width="130" height="460" />
            <polygon points="1395,220 1330,320 1460,320" />
            <rect x="1480" y="460" width="90" height="320" />
            <rect x="1590" y="390" width="120" height="390" />
            <rect x="1730" y="450" width="80" height="330" />
        </g>
        <!-- Infinite Neon Grid Perspective -->
        <path d="M0,740 L1920,740 L1920,1080 L0,1080 Z" fill="#040108" stroke="{c_prim}" stroke-width="4" />
        <line x1="0" y1="780" x2="1920" y2="780" stroke="{c_sec}" stroke-width="3" />
        <line x1="0" y1="840" x2="1920" y2="840" stroke="{c_prim}" stroke-width="4" />
        <line x1="0" y1="920" x2="1920" y2="920" stroke="{c_acc}" stroke-width="5" />
        <line x1="0" y1="1020" x2="1920" y2="1020" stroke="{c_acc}" stroke-width="6" />
        <!-- Perspective Vertical Beams -->
        <line x1="960" y1="740" x2="960" y2="1080" stroke="{c_acc}" stroke-width="5" />
        <line x1="960" y1="740" x2="680" y2="1080" stroke="{c_prim}" stroke-width="4" />
        <line x1="960" y1="740" x2="380" y2="1080" stroke="{c_prim}" stroke-width="4" />
        <line x1="960" y1="740" x2="0" y2="1080" stroke="{c_prim}" stroke-width="4" />
        <line x1="960" y1="740" x2="1240" y2="1080" stroke="{c_prim}" stroke-width="4" />
        <line x1="960" y1="740" x2="1540" y2="1080" stroke="{c_prim}" stroke-width="4" />
        <line x1="960" y1="740" x2="1920" y2="1080" stroke="{c_prim}" stroke-width="4" />
        """
    elif theme_type == "ocean_edm":
        scene_art = f"""
        <!-- Tropical Ocean Sunset & Palms & Laser Fireworks -->
        <circle cx="960" cy="580" r="260" fill="{c_prim}" opacity="0.85" />
        <!-- Ocean Horizon & Waves -->
        <rect x="0" y="680" width="1920" height="400" fill="#030C1A" />
        <path d="M0,740 Q480,710 960,740 T1920,740 L1920,1080 L0,1080 Z" fill="#020812" />
        <path d="M0,820 Q480,780 960,820 T1920,820 L1920,1080 L0,1080 Z" fill="#01040A" />
        <!-- Laser Pyrotechnics Radiating -->
        <line x1="960" y1="680" x2="200" y2="150" stroke="{c_acc}" stroke-width="4" opacity="0.8" />
        <line x1="960" y1="680" x2="500" y2="80" stroke="{c_prim}" stroke-width="5" opacity="0.8" />
        <line x1="960" y1="680" x2="960" y2="40" stroke="{c_acc}" stroke-width="6" opacity="0.9" />
        <line x1="960" y1="680" x2="1420" y2="80" stroke="{c_prim}" stroke-width="5" opacity="0.8" />
        <line x1="960" y1="680" x2="1720" y2="150" stroke="{c_acc}" stroke-width="4" opacity="0.8" />
        <!-- Fireworks Bursts -->
        <circle cx="450" cy="220" r="45" fill="none" stroke="{c_acc}" stroke-width="3" stroke-dasharray="6,8" />
        <circle cx="1470" cy="220" r="45" fill="none" stroke="{c_acc}" stroke-width="3" stroke-dasharray="6,8" />
        <!-- Palm Tree Silhouettes Left & Right -->
        <path d="M120,1080 Q160,800 240,600 M240,600 Q150,560 50,620 M240,600 Q180,510 120,490 M240,600 Q260,480 290,460 M240,600 Q320,530 380,560" stroke="#010307" stroke-width="16" fill="none" stroke-linecap="round" />
        <path d="M1800,1080 Q1760,800 1680,600 M1680,600 Q1770,560 1870,620 M1680,600 Q1740,510 1800,490 M1680,600 Q1660,480 1630,460 M1680,600 Q1600,530 1540,560" stroke="#010307" stroke-width="16" fill="none" stroke-linecap="round" />
        """
    else:
        # Grand Concert & Soundwave Arena for other themes
        scene_art = f"""
        <!-- Grand Cosmic Symphony Stage & Harmonic Waves -->
        <circle cx="960" cy="540" r="380" fill="none" stroke="{c_prim}" stroke-width="4" opacity="0.3" stroke-dasharray="20,15" />
        <circle cx="960" cy="540" r="260" fill="none" stroke="{c_acc}" stroke-width="6" opacity="0.5" />
        <circle cx="960" cy="540" r="140" fill="{bg2}" stroke="{c_prim}" stroke-width="8" />
        <!-- Vertical Architectural Sound Columns -->
        <rect x="220" y="320" width="80" height="520" rx="16" fill="{bg2}" stroke="{c_sec}" stroke-width="4" />
        <rect x="360" y="240" width="80" height="600" rx="16" fill="{bg2}" stroke="{c_prim}" stroke-width="4" />
        <rect x="1480" y="240" width="80" height="600" rx="16" fill="{bg2}" stroke="{c_prim}" stroke-width="4" />
        <rect x="1620" y="320" width="80" height="520" rx="16" fill="{bg2}" stroke="{c_sec}" stroke-width="4" />
        <!-- Dynamic Harmonic Sine Wave Stream -->
        <path d="M0,840 Q240,680 480,840 T960,840 T1440,840 T1920,840" fill="none" stroke="{c_acc}" stroke-width="8" opacity="0.75" />
        <path d="M0,880 Q240,740 480,880 T960,880 T1440,880 T1920,880" fill="none" stroke="{c_prim}" stroke-width="5" opacity="0.5" />
        <!-- Stage Platform Base -->
        <polygon points="260,840 1660,840 1820,1080 100,1080" fill="#060913" stroke="{c_sec}" stroke-width="4" />
        """

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
  <defs>
    <linearGradient id="wp_bg_{index}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{bg1}" />
      <stop offset="45%" stop-color="{bg2}" />
      <stop offset="100%" stop-color="{bg3}" />
    </linearGradient>

    <radialGradient id="spotlight_core_{index}" cx="50%" cy="30%" r="60%">
      <stop offset="0%" stop-color="{c_acc}" stop-opacity="0.45" />
      <stop offset="50%" stop-color="{c_prim}" stop-opacity="0.15" />
      <stop offset="100%" stop-color="{bg3}" stop-opacity="0" />
    </radialGradient>
  </defs>

  <!-- Deep Atmosphere Canvas -->
  <rect width="1920" height="1080" fill="url(#wp_bg_{index})" />

  <!-- Atmospheric Spotlight Glow Core -->
  <rect width="1920" height="1080" fill="url(#spotlight_core_{index})" />

  <!-- Thematic Scene Geometry -->
  {scene_art}

  <!-- Lower Branding Header Badge -->
  <g transform="translate(100, 1000)">
    <rect x="0" y="-36" width="460" height="54" rx="27" fill="rgba(15, 23, 42, 0.85)" stroke="{c_acc}" stroke-width="2.5" />
    <circle cx="32" cy="-9" r="14" fill="{c_prim}" />
    <text x="60" y="-2" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="800" fill="#FFFFFF" letter-spacing="1">
      {code_str} • {theme_title.upper()}
    </text>
  </g>

  <!-- Upper Official Watermark -->
  <g transform="translate(1820, 60)">
    <text x="0" y="0" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" fill="{c_acc}" text-anchor="end" opacity="0.8" letter-spacing="2">
      TICKETFLOW EXCLUSIVE STAR SERIES
    </text>
  </g>
</svg>"""
    return svg

def main():
    catalog = {
        "total_avatars": 100,
        "total_wallpapers": 100,
        "avatars": [],
        "wallpapers": [],
    }

    print("Generating 100 Avatars and 100 Panoramic Wallpapers...", flush=True)

    # 1. Generate 100 Avatars
    for i in range(1, 101):
        arch_idx = (i - 1) % len(ARCHETYPES)
        pal_idx = (i - 1) % len(PALETTES)
        archetype = ARCHETYPES[arch_idx]
        palette = PALETTES[pal_idx]

        svg_content = make_avatar_svg(i, archetype, palette)
        filename = f"avatar_{i:03d}.svg"

        path_1 = os.path.join(AVATARS_DEST_1, filename)
        path_2 = os.path.join(AVATARS_DEST_2, filename)

        with open(path_1, "w", encoding="utf-8") as f:
            f.write(svg_content)
        with open(path_2, "w", encoding="utf-8") as f:
            f.write(svg_content)

        catalog["avatars"].append({
            "id": i,
            "filename": filename,
            "title": f"{archetype['title']} #{i:03d}",
            "genre": archetype["genre"],
            "palette": palette["name"],
            "url": f"/images/stars/avatars/{filename}",
            "description": archetype["desc"],
        })

    print("✓ Successfully generated 100/100 Avatars!", flush=True)

    # 2. Generate 100 Wallpapers
    for i in range(1, 101):
        theme_idx = (i - 1) % len(WALLPAPER_THEMES)
        pal_idx = (i - 1) % len(PALETTES)
        theme = WALLPAPER_THEMES[theme_idx]
        palette = PALETTES[pal_idx]

        svg_content = make_wallpaper_svg(i, theme, palette)
        filename = f"wallpaper_{i:03d}.svg"

        path_1 = os.path.join(WALLPAPERS_DEST_1, filename)
        path_2 = os.path.join(WALLPAPERS_DEST_2, filename)

        with open(path_1, "w", encoding="utf-8") as f:
            f.write(svg_content)
        with open(path_2, "w", encoding="utf-8") as f:
            f.write(svg_content)

        catalog["wallpapers"].append({
            "id": i,
            "filename": filename,
            "title": f"{theme['title']} #{i:03d}",
            "mood": theme["mood"],
            "palette": palette["name"],
            "url": f"/images/stars/wallpapers/{filename}",
        })

    print("✓ Successfully generated 100/100 Panoramic Wallpapers!", flush=True)

    # 3. Save Master Catalog JSON
    with open(CATALOG_PATH, "w", encoding="utf-8") as f:
        json.dump(catalog, f, indent=2, ensure_ascii=False)
    
    catalog_path_2 = os.path.join(r"d:\Desktop\GitHub\ticketflow\generated_assets\stars", "stars_asset_catalog.json")
    with open(catalog_path_2, "w", encoding="utf-8") as f:
        json.dump(catalog, f, indent=2, ensure_ascii=False)

    print(f"✓ Master Catalog saved to {CATALOG_PATH}", flush=True)
    print("ALL 200 STAR ASSETS GENERATED SUCCESSFULLY!", flush=True)

if __name__ == "__main__":
    main()
