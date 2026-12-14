"""Vietnamese province lookup matrix and Haversine distance computation."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Any

from .text import normalize_text


@dataclass(frozen=True, slots=True)
class Province:
    id: str
    code: str
    name: str
    aliases: tuple[str, ...]
    lat: float
    lng: float
    region: str


VIETNAM_PROVINCES: tuple[Province, ...] = (
    Province("HN", "HN", "Hà Nội", ("ha noi", "hanoi", "hn"), 21.0285, 105.8542, "Bắc"),
    Province("HCM", "HCM", "TP. Hồ Chí Minh", ("ho chi minh", "hcm", "tphcm", "tp hcm", "tp.hcm", "tp. hcm", "sai gon", "saigon", "sg"), 10.8231, 106.6297, "Nam"),
    Province("DN", "DN", "Đà Nẵng", ("da nang", "danang", "dn"), 16.0544, 108.2022, "Trung"),
    Province("HP", "HP", "Hải Phòng", ("hai phong", "haiphong", "hp"), 20.8449, 106.6881, "Bắc"),
    Province("CT", "CT", "Cần Thơ", ("can tho", "cantho", "ct"), 10.0452, 105.7469, "Nam"),
    Province("LD", "LD", "Lâm Đồng (Đà Lạt)", ("da lat", "dalat", "lam dong", "lamdong"), 11.9404, 108.4583, "Tây Nguyên"),
    Province("KH", "KH", "Khánh Hòa (Nha Trang)", ("nha trang", "nhatrang", "khanh hoa", "khanhhoa"), 12.2388, 109.1967, "Trung"),
    Province("TTH", "TTH", "Thừa Thiên Huế", ("hue", "thua thien hue"), 16.4637, 107.5909, "Trung"),
    Province("VT", "VT", "Bà Rịa - Vũng Tàu", ("vung tau", "vungtau", "ba ria vung tau"), 10.3460, 107.0843, "Nam"),
    Province("QN", "QN", "Quảng Ninh (Hạ Long)", ("quang ninh", "ha long", "halong"), 20.9505, 107.0734, "Bắc"),
    Province("BD", "BD", "Bình Dương", ("binh duong", "binhduong"), 11.1600, 106.6500, "Nam"),
    Province("DNAI", "DNAI", "Đồng Nai (Biên Hòa)", ("dong nai", "dongnai", "bien hoa"), 10.9574, 106.8427, "Nam"),
    Province("BN", "BN", "Bắc Ninh", ("bac ninh", "bacninh"), 21.1861, 106.0763, "Bắc"),
    Province("TH", "TH", "Thanh Hóa", ("thanh hoa", "thanhhoa"), 19.8067, 105.7852, "Bắc Trung Bộ"),
    Province("NA", "NA", "Nghệ An (Vinh)", ("nghe an", "nghean", "vinh"), 18.6796, 105.6813, "Bắc Trung Bộ"),
    Province("QNA", "QNA", "Quảng Nam (Hội An)", ("quang nam", "quangnam", "hoi an", "hoian"), 15.8801, 108.3380, "Trung"),
    Province("BDI", "BDI", "Bình Định (Quy Nhơn)", ("binh dinh", "binhdinh", "quy nhon", "quynhon"), 13.7830, 109.2197, "Trung"),
    Province("DL", "DL", "Đắk Lắk (Buôn Ma Thuột)", ("dak lak", "daklak", "buon ma thuot"), 12.6667, 108.0383, "Tây Nguyên"),
    Province("KG", "KG", "Kiên Giang (Phú Quốc)", ("kien giang", "kiengiang", "phu quoc", "phuquoc"), 10.2899, 103.9840, "Nam"),
    Province("LC", "LC", "Lào Cai (Sa Pa)", ("lao cai", "laocai", "sa pa", "sapa"), 22.3364, 103.8438, "Tây Bắc"),
    Province("TN", "TN", "Tây Ninh", ("tay ninh", "tayninh"), 11.3100, 106.0983, "Nam"),
    Province("TG", "TG", "Tiền Giang (Mỹ Tho)", ("tien giang", "tiengiang", "my tho"), 10.3592, 106.3639, "Nam"),
    Province("BT", "BT", "Bến Tre", ("ben tre", "bentre"), 10.2415, 106.3759, "Nam"),
    Province("AG", "AG", "An Giang (Long Xuyên)", ("an giang", "angiang", "long xuyen"), 10.5216, 105.1259, "Nam"),
    Province("HD", "HD", "Hải Dương", ("hai duong", "haiduong"), 20.9373, 106.3150, "Bắc"),
    Province("ND", "ND", "Nam Định", ("nam dinh", "namdinh"), 20.4344, 106.1773, "Bắc"),
    Province("TNG", "TNG", "Thái Nguyên", ("thai nguyen", "thainguyen"), 21.5942, 105.8482, "Bắc"),
    Province("BTH", "BTH", "Bình Thuận (Phan Thiết)", ("binh thuan", "phan thiet"), 10.9333, 108.1000, "Trung"),
    Province("GL", "GL", "Gia Lai (Pleiku)", ("gia lai", "pleiku"), 13.9833, 108.0000, "Tây Nguyên"),
    Province("QB", "QB", "Quảng Bình (Đồng Hới)", ("quang binh", "dong hoi"), 17.4687, 106.6236, "Bắc Trung Bộ"),
    Province("VP", "VP", "Vĩnh Phúc", ("vinh phuc", "vinh yen"), 21.3089, 105.6049, "Bắc"),
    Province("TB", "TB", "Thái Bình", ("thai binh", "thaibinh"), 20.4464, 106.3366, "Bắc"),
    Province("HY", "HY", "Hưng Yên", ("hung yen", "hungyen"), 20.6464, 106.0511, "Bắc"),
    Province("CM", "CM", "Cà Mau", ("ca mau", "camau"), 9.1769, 105.1524, "Nam"),
)

_PROVINCE_MAP: dict[str, Province] = {}
for _prov in VIETNAM_PROVINCES:
    _PROVINCE_MAP[_prov.id.lower()] = _prov
    _PROVINCE_MAP[_prov.code.lower()] = _prov
    _PROVINCE_MAP[normalize_text(_prov.name)] = _prov
    for _alias in _prov.aliases:
        _PROVINCE_MAP[_alias.lower()] = _prov
        _PROVINCE_MAP[normalize_text(_alias)] = _prov


def find_province(query: str | None) -> Province | None:
    """Resolve province metadata from freeform name, code, or alias."""
    if not query or not isinstance(query, str):
        return None
    clean = normalize_text(query)
    if not clean:
        return None
    if clean in _PROVINCE_MAP:
        return _PROVINCE_MAP[clean]
    for prov in VIETNAM_PROVINCES:
        prov_clean = normalize_text(prov.name)
        if clean in prov_clean or prov_clean in clean:
            return prov
        for alias in prov.aliases:
            norm_alias = normalize_text(alias)
            if norm_alias and (norm_alias in clean or clean in norm_alias):
                return prov
    return None


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> int:
    earth_radius_km = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lon = math.radians(lon2 - lon1)
    a = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(d_lon / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(earth_radius_km * c)


def calculate_distance(from_str: str | None, to_str: str | None) -> dict[str, Any]:
    """Compute distance payload matching Node LocationService format."""
    from_prov = find_province(from_str)
    to_prov = find_province(to_str)
    if not from_prov or not to_prov:
        return {
            "from": from_str,
            "to": to_str,
            "distance_km": None,
            "formatted": "Chưa rõ khoảng cách",
            "is_same_province": False,
            "found_from": bool(from_prov),
            "found_to": bool(to_prov),
        }

    if from_prov.id == to_prov.id:
        return {
            "from": from_prov.name,
            "to": to_prov.name,
            "from_code": from_prov.code,
            "to_code": to_prov.code,
            "distance_km": 0,
            "formatted": "Cùng tỉnh/thành với bạn",
            "is_same_province": True,
        }

    distance_km = _haversine_km(from_prov.lat, from_prov.lng, to_prov.lat, to_prov.lng)
    return {
        "from": from_prov.name,
        "to": to_prov.name,
        "from_code": from_prov.code,
        "to_code": to_prov.code,
        "distance_km": distance_km,
        "formatted": f"Cách bạn ~{distance_km} km",
        "is_same_province": False,
    }


def compute_geo_similarity(
    target_location: str | None, candidate_location: str | None
) -> tuple[float, dict[str, Any] | None]:
    """Return normalized geographic similarity [0..1] and structured distance_info."""
    if not target_location or not candidate_location:
        return 0.0, None
    distance_info = calculate_distance(target_location, candidate_location)
    if distance_info.get("is_same_province"):
        return 1.0, distance_info
    dist_km = distance_info.get("distance_km")
    if dist_km is not None and dist_km < 100:
        return 0.6, distance_info
    prov_a = find_province(target_location)
    prov_b = find_province(candidate_location)
    if prov_a and prov_b and prov_a.region == prov_b.region:
        return 0.25, distance_info
    return 0.0, distance_info
