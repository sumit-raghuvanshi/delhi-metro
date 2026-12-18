import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  ArrowLeftRight,
  Clock,
  Layers,
  Map as MapIcon,
  Navigation,
  Route as RouteIcon,
  Search,
  X,
  Bus,
  ChevronRight,
  Share2,
  MapPin,
  Copy,
  Check,
} from "lucide-react";

/* =====================================================================
 * 1. ORIGINAL DELHI METRO (DMRC) LOGO COMPONENT
 * ===================================================================== */
function DMRCLogo({ size = 38 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Delhi Metro Logo"
      className="shrink-0 drop-shadow-sm"
    >
      <circle cx="50" cy="50" r="46" stroke="#D71920" strokeWidth="8" fill="#FFFFFF" />
      <rect x="20" y="34" width="60" height="8" rx="4" fill="#D71920" />
      <rect x="20" y="58" width="60" height="8" rx="4" fill="#D71920" />
      <path d="M62 34L38 66" stroke="#D71920" strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}

/* =====================================================================
 * 2. MAP BASELAYER STYLES (Google Maps–style Layers Picker)
 * ===================================================================== */
const MAP_STYLES = [
  {
    id: "voyager",
    label: "Default",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    preview: "linear-gradient(135deg, #f3efe6 0%, #dce7d3 55%, #b6d4f2 100%)",
  },
  {
    id: "light",
    label: "Light",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    preview: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
  },
  {
    id: "terrain",
    label: "Terrain",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    preview: "linear-gradient(135deg, #d8e8c8 0%, #c8d9b0 50%, #e8e2d0 100%)",
  },
  {
    id: "satellite",
    label: "Satellite",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    preview: "linear-gradient(135deg, #1f3b2c 0%, #2f4f4f 55%, #162447 100%)",
  },
  {
    id: "dark",
    label: "Dark",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    preview: "linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #334155 100%)",
  },
];

/* =====================================================================
 * 3. DELHI METRO DATASET & GRAPH
 * ===================================================================== */
const LINE_META = {
  Yellow: { color: "#EAB308", peak: 3.0, offPeak: 4.0 },
  Blue: { color: "#2563EB", peak: 3.0, offPeak: 4.2 },
  Red: { color: "#DC2626", peak: 4.5, offPeak: 5.5 },
  Violet: { color: "#7C3AED", peak: 3.5, offPeak: 5.0 },
  Pink: { color: "#EC4899", peak: 5.5, offPeak: 6.8 },
  Magenta: { color: "#C026D3", peak: 5.5, offPeak: 6.5 },
  Green: { color: "#16A34A", peak: 4.5, offPeak: 5.5 },
  Orange: { color: "#F97316", peak: 10.0, offPeak: 10.0 },
  Grey: { color: "#6B7280", peak: 7.5, offPeak: 12.0 },
  Rapid: { color: "#0EA5E9", peak: 4.0, offPeak: 5.5 },
};

const STATION_COORDS = {
  "Samaypur Badli": [28.7446, 77.138],
  "Rohini Sector 18, 19": [28.7383, 77.1398],
  "Haiderpur Badli Mor": [28.7299, 77.1494],
  Jahangirpuri: [28.7259, 77.1627],
  "Adarsh Nagar": [28.7164, 77.1705],
  Azadpur: [28.7069, 77.1805],
  "Model Town": [28.7028, 77.1936],
  "GTB Nagar": [28.6979, 77.2063],
  Vishwavidyalaya: [28.6948, 77.2148],
  "Vidhan Sabha": [28.688, 77.2214],
  "Civil Lines": [28.6776, 77.2249],
  "Kashmere Gate": [28.6675, 77.2282],
  "Chandni Chowk": [28.6579, 77.23],
  "Chawri Bazar": [28.6494, 77.2264],
  "New Delhi": [28.6425, 77.2207],
  "Rajiv Chowk": [28.6328, 77.2197],
  "Patel Chowk": [28.6229, 77.2139],
  "Central Secretariat": [28.6147, 77.2119],
  "Udyog Bhawan": [28.6117, 77.2119],
  "Lok Kalyan Marg": [28.5973, 77.2109],
  Jorbagh: [28.5872, 77.2153],
  INA: [28.5745, 77.2094],
  AIIMS: [28.5689, 77.2078],
  "Green Park": [28.5597, 77.2068],
  "Hauz Khas": [28.5433, 77.2067],
  "Malviya Nagar": [28.5289, 77.2056],
  Saket: [28.5206, 77.2013],
  "Qutab Minar": [28.5127, 77.1865],
  Chhatarpur: [28.5067, 77.1749],
  Sultanpur: [28.4993, 77.1615],
  Ghitorni: [28.4938, 77.1492],
  "Arjan Garh": [28.4808, 77.1258],
  "Guru Dronacharya": [28.482, 77.1023],
  Sikanderpur: [28.4818, 77.0924],
  "MG Road": [28.4796, 77.0801],
  "IFFCO Chowk": [28.4721, 77.0724],
  "Millennium City Centre Gurugram": [28.4593, 77.0725],

  "Sector 55-56": [28.4237, 77.1045],
  "Sector 54 Chowk": [28.4316, 77.103],
  "Sector 53-54": [28.4446, 77.0972],
  "Sector 42-43": [28.4565, 77.0972],
  "Phase 1": [28.4706, 77.0942],
  "Phase 2": [28.4903, 77.092],
  "Belvedere Towers": [28.4918, 77.0885],
  "Cyber City": [28.495, 77.0895],
  "Moulsari Avenue": [28.4981, 77.0956],
  "Phase 3": [28.4936, 77.0938],

  "Dwarka Sector 21": [28.5523, 77.0583],
  "Dwarka Sector 8": [28.5656, 77.0671],
  "Dwarka Sector 9": [28.5743, 77.0653],
  "Dwarka Sector 10": [28.581, 77.0574],
  "Dwarka Sector 11": [28.5865, 77.0493],
  "Dwarka Sector 12": [28.5923, 77.0405],
  "Dwarka Sector 13": [28.597, 77.0333],
  "Dwarka Sector 14": [28.6022, 77.0258],
  Dwarka: [28.6156, 77.022],
  "Dwarka Mor": [28.6193, 77.0333],
  Nawada: [28.6202, 77.0452],
  "Uttam Nagar West": [28.6218, 77.0558],
  "Uttam Nagar East": [28.6248, 77.0653],
  "Janakpuri West": [28.6295, 77.0777],
  "Janakpuri East": [28.6329, 77.0867],
  "Tilak Nagar": [28.6366, 77.0965],
  "Subhash Nagar": [28.6404, 77.1051],
  "Tagore Garden": [28.6438, 77.1128],
  "Rajouri Garden": [28.6492, 77.1219],
  "Ramesh Nagar": [28.6528, 77.1316],
  "Moti Nagar": [28.6579, 77.1425],
  "Kirti Nagar": [28.6557, 77.1506],
  Shadipur: [28.6516, 77.1582],
  "Patel Nagar": [28.6451, 77.1692],
  "Rajendra Place": [28.6425, 77.1782],
  "Karol Bagh": [28.644, 77.1886],
  Jhandewalan: [28.6443, 77.1999],
  "Ramakrishna Ashram Marg": [28.6392, 77.2084],
  "Barakhamba Road": [28.6299, 77.2242],
  "Mandi House": [28.6259, 77.2342],
  "Supreme Court": [28.6231, 77.2427],
  Indraprastha: [28.6204, 77.2494],
  "Yamuna Bank": [28.6233, 77.2683],
  Akshardham: [28.6181, 77.2787],
  "Mayur Vihar": [28.6044, 77.2896],
  "Mayur Vihar Extension": [28.5942, 77.2945],
  "New Ashok Nagar": [28.5891, 77.3016],
  "Noida Sector 15": [28.585, 77.3116],
  "Noida Sector 16": [28.5784, 77.3175],
  "Noida Sector 18": [28.5708, 77.3261],
  "Botanical Garden": [28.5641, 77.3342],
  "Golf Course": [28.5671, 77.3459],
  "Noida City Centre": [28.5747, 77.356],
  "Noida Sector 34": [28.5805, 77.3612],
  "Noida Sector 52": [28.5886, 77.3629],
  "Noida Sector 61": [28.5982, 77.3688],
  "Noida Sector 59": [28.6075, 77.3728],
  "Noida Sector 62": [28.6177, 77.3738],
  "Noida Electronic City": [28.6279, 77.3769],

  Rithala: [28.7208, 77.1072],
  "Rohini West": [28.7149, 77.1153],
  "Rohini East": [28.7076, 77.1257],
  Pitampura: [28.7032, 77.1322],
  "Kohat Enclave": [28.698, 77.1404],
  "Netaji Subhash Place": [28.6959, 77.1526],
  "Keshav Puram": [28.6889, 77.1616],
  "Kanhaiya Nagar": [28.6826, 77.1646],
  Inderlok: [28.6733, 77.1704],
  "Shastri Nagar": [28.67, 77.1817],
  "Pratap Nagar": [28.6667, 77.1989],
  "Pul Bangash": [28.6664, 77.2073],
  "Tis Hazari": [28.6671, 77.2165],
  "Shastri Park": [28.6681, 77.2504],
  Seelampur: [28.6698, 77.2668],
  Welcome: [28.6718, 77.2776],
  Shahdara: [28.6734, 77.2896],
  "Mansarovar Park": [28.6754, 77.3012],
  Jhilmil: [28.6758, 77.3124],
  "Dilshad Garden": [28.6758, 77.3215],
  "Shaheed Nagar": [28.6759, 77.3347],
  "Raj Bagh": [28.6756, 77.3502],
  "Major Mohit Sharma": [28.6761, 77.3627],
  "Shyam Park": [28.6764, 77.3728],
  "Mohan Nagar": [28.6759, 77.3842],
  Arthala: [28.6758, 77.3924],
  "Hindon River": [28.6756, 77.405],
  "Shaheed Sthal": [28.6706, 77.4156],

  "Lal Quila": [28.656, 77.2392],
  "Jama Masjid": [28.6499, 77.2377],
  "Delhi Gate": [28.6396, 77.2414],
  ITO: [28.6295, 77.2414],
  Janpath: [28.6251, 77.2194],
  "Khan Market": [28.6001, 77.2271],
  "JLN Stadium": [28.5839, 77.2339],
  Jangpura: [28.5844, 77.2378],
  "Lajpat Nagar": [28.5698, 77.2367],
  Moolchand: [28.5642, 77.2342],
  "Kailash Colony": [28.5554, 77.2423],
  "Nehru Place": [28.5515, 77.2516],
  "Kalkaji Mandir": [28.5494, 77.2591],
  "Govind Puri": [28.5446, 77.2636],
  "Harkesh Nagar Okhla": [28.5432, 77.2752],
  "Jasola Apollo": [28.5382, 77.283],
  "Sarita Vihar": [28.5284, 77.2882],
  "Mohan Estate": [28.5192, 77.2943],
  Tughlakabad: [28.5023, 77.2994],
  "Badarpur Border": [28.4932, 77.3033],
  Sarai: [28.4743, 77.3054],
  "NHPC Chowk": [28.4581, 77.3075],
  "Mewla Maharajpur": [28.4437, 77.3095],
  "Sector 28 Faridabad": [28.4292, 77.3112],
  "Badkal Mor": [28.4148, 77.313],
  "Old Faridabad": [28.4044, 77.3144],
  "Neelam Chowk Ajronda": [28.3976, 77.3156],
  "Bata Chowk": [28.3855, 77.3134],
  "Escorts Mujesar": [28.3702, 77.3152],
  "Sant Surdas (Sihi)": [28.3533, 77.316],
  "Raja Nahar Singh": [28.3401, 77.3168],

  "Majlis Park": [28.7244, 77.1819],
  "Shalimar Bagh": [28.7016, 77.165],
  Shakurpur: [28.6881, 77.1422],
  "Punjabi Bagh West": [28.6687, 77.1282],
  "ESI Basaidarapur": [28.6591, 77.1257],
  Mayapuri: [28.6373, 77.1297],
  "Naraina Vihar": [28.6289, 77.1362],
  "Delhi Cantt": [28.6064, 77.1404],
  "Dhaula Kuan": [28.5919, 77.1617],
  "Durgabai Deshmukh South Campus": [28.5877, 77.1684],
  "Sir M. Vishweshwaraiah Moti Bagh": [28.579, 77.1806],
  "Bhikaji Cama Place": [28.5678, 77.1872],
  "Sarojini Nagar": [28.5746, 77.1955],
  "South Extension": [28.5686, 77.2211],
  Vinobapuri: [28.5672, 77.2485],
  Ashram: [28.5718, 77.2591],
  "Sarai Kale Khan Nizamuddin": [28.5889, 77.2599],
  "Mayur Vihar Pocket 1": [28.6094, 77.2943],
  "Trilokpuri Sanjay Lake": [28.6134, 77.3042],
  "East Vinod Nagar Mayur Vihar II": [28.6203, 77.3071],
  "Mandawali West Vinod Nagar": [28.6253, 77.3046],
  "IP Extension": [28.6317, 77.3029],
  "Anand Vihar": [28.6469, 77.316],
  Karkarduma: [28.6487, 77.3061],
  "Karkarduma Court": [28.6529, 77.2939],
  "Krishna Nagar": [28.6591, 77.2839],
  "East Azad Nagar": [28.6653, 77.2804],
  Jafrabad: [28.682, 77.2785],
  Maujpur: [28.6921, 77.2797],
  Gokulpuri: [28.7024, 77.2807],
  "Johri Enclave": [28.7112, 77.2828],
  "Shiv Vihar": [28.7191, 77.2849],

  "Dabri Mor": [28.6161, 77.0844],
  Dashrathpuri: [28.602, 77.0846],
  Palam: [28.5877, 77.0846],
  "Sadar Bazar Cantonment": [28.5776, 77.1101],
  "Terminal 1 IGI Airport": [28.5603, 77.0882],
  "Shankar Vihar": [28.5582, 77.1411],
  "Vasant Vihar": [28.5586, 77.1604],
  Munirka: [28.5579, 77.1742],
  "R.K. Puram": [28.5571, 77.1856],
  "IIT Delhi": [28.5469, 77.1932],
  "Panchsheel Park": [28.5416, 77.2179],
  "Chirag Delhi": [28.5396, 77.2292],
  "Greater Kailash": [28.5425, 77.24],
  "Nehru Enclave": [28.5462, 77.2512],
  "Okhla NSIC": [28.5535, 77.2654],
  "Sukhdev Vihar": [28.5596, 77.2738],
  "Jamia Millia Islamia": [28.5637, 77.2816],
  "Okhla Vihar": [28.5653, 77.2913],
  "Jasola Vihar Shaheen Bagh": [28.5503, 77.2943],
  "Kalindi Kunj": [28.5446, 77.3095],
  "Okhla Bird Sanctuary": [28.5582, 77.3133],

  "Ashok Park Main": [28.6716, 77.1553],
  "Punjabi Bagh": [28.6725, 77.1456],
  "Shivaji Park": [28.675, 77.1303],
  Madipur: [28.6766, 77.119],
  "Paschim Vihar East": [28.6776, 77.112],
  "Paschim Vihar West": [28.6788, 77.1023],
  Peeragarhi: [28.6797, 77.0928],
  "Udyog Nagar": [28.6808, 77.0816],
  "Surajmal Stadium": [28.6815, 77.0736],
  Nangloi: [28.6822, 77.0647],
  "Nangloi Railway Station": [28.6826, 77.0558],
  "Rajdhani Park": [28.6827, 77.0439],
  Mundka: [28.6826, 77.0294],
  "Mundka Industrial Area": [28.6836, 77.0169],
  Ghevra: [28.6852, 76.9963],
  "Tikri Kalan": [28.6873, 76.976],
  "Tikri Border": [28.6889, 76.9602],
  "Pandit Shree Ram Sharma": [28.6912, 76.9432],
  "Bahadurgarh City": [28.6941, 76.9301],
  "Brigadier Hoshiar Singh": [28.6976, 76.9195],

  "Shivaji Stadium": [28.629, 77.2119],
  "Delhi Aerocity": [28.5489, 77.1209],
  "IGI Airport": [28.5567, 77.0869],
  "Yashobhoomi Dwarka Sector 25": [28.5422, 77.0445],

  Nangli: [28.6186, 77.0085],
  Najafgarh: [28.6126, 76.9855],
  "Dhansa Bus Stand": [28.6094, 76.9767],
};

const LINE_SEQUENCES = {
  Yellow: [
    ["Samaypur Badli", 0], ["Rohini Sector 18, 19", 2], ["Haiderpur Badli Mor", 2],
    ["Jahangirpuri", 2], ["Adarsh Nagar", 2], ["Azadpur", 2], ["Model Town", 2],
    ["GTB Nagar", 2], ["Vishwavidyalaya", 2], ["Vidhan Sabha", 2], ["Civil Lines", 2],
    ["Kashmere Gate", 2], ["Chandni Chowk", 2], ["Chawri Bazar", 2], ["New Delhi", 2],
    ["Rajiv Chowk", 2], ["Patel Chowk", 2], ["Central Secretariat", 2], ["Udyog Bhawan", 2],
    ["Lok Kalyan Marg", 2], ["Jorbagh", 2], ["INA", 2], ["AIIMS", 2], ["Green Park", 2],
    ["Hauz Khas", 2], ["Malviya Nagar", 2], ["Saket", 2], ["Qutab Minar", 2],
    ["Chhatarpur", 2], ["Sultanpur", 2], ["Ghitorni", 2], ["Arjan Garh", 2],
    ["Guru Dronacharya", 2], ["Sikanderpur", 2], ["MG Road", 2], ["IFFCO Chowk", 2],
    ["Millennium City Centre Gurugram", 2],
  ],
  Rapid: [
    ["Sector 55-56", 0], ["Sector 54 Chowk", 2], ["Sector 53-54", 2],
    ["Sector 42-43", 2], ["Phase 1", 2], ["Sikanderpur", 3], ["Phase 2", 2],
    ["Belvedere Towers", 2], ["Cyber City", 2], ["Moulsari Avenue", 2], ["Phase 3", 2],
  ],
  Blue: [
    ["Dwarka Sector 21", 0], ["Dwarka Sector 8", 2], ["Dwarka Sector 9", 2],
    ["Dwarka Sector 10", 2], ["Dwarka Sector 11", 2], ["Dwarka Sector 12", 2],
    ["Dwarka Sector 13", 2], ["Dwarka Sector 14", 2], ["Dwarka", 2], ["Dwarka Mor", 2],
    ["Nawada", 2], ["Uttam Nagar West", 2], ["Uttam Nagar East", 2], ["Janakpuri West", 2],
    ["Janakpuri East", 2], ["Tilak Nagar", 2], ["Subhash Nagar", 2], ["Tagore Garden", 2],
    ["Rajouri Garden", 2], ["Ramesh Nagar", 2], ["Moti Nagar", 2], ["Kirti Nagar", 2],
    ["Shadipur", 2], ["Patel Nagar", 2], ["Rajendra Place", 2], ["Karol Bagh", 2],
    ["Jhandewalan", 2], ["Ramakrishna Ashram Marg", 2], ["Rajiv Chowk", 2],
    ["Barakhamba Road", 2], ["Mandi House", 2], ["Supreme Court", 2], ["Indraprastha", 2],
    ["Yamuna Bank", 3], ["Akshardham", 3], ["Mayur Vihar", 3], ["Mayur Vihar Extension", 2],
    ["New Ashok Nagar", 2], ["Noida Sector 15", 2], ["Noida Sector 16", 2], ["Noida Sector 18", 2],
    ["Botanical Garden", 2], ["Golf Course", 2], ["Noida City Centre", 2], ["Noida Sector 34", 2],
    ["Noida Sector 52", 2], ["Noida Sector 61", 2], ["Noida Sector 59", 2],
    ["Noida Sector 62", 2], ["Noida Electronic City", 2],
  ],
  Red: [
    ["Rithala", 0], ["Rohini West", 2], ["Rohini East", 2], ["Pitampura", 2],
    ["Kohat Enclave", 2], ["Netaji Subhash Place", 2], ["Keshav Puram", 2], ["Kanhaiya Nagar", 2],
    ["Inderlok", 2], ["Shastri Nagar", 2], ["Pratap Nagar", 2], ["Pul Bangash", 2],
    ["Tis Hazari", 2], ["Kashmere Gate", 2], ["Shastri Park", 3], ["Seelampur", 2],
    ["Welcome", 2], ["Shahdara", 2], ["Mansarovar Park", 2], ["Jhilmil", 2],
    ["Dilshad Garden", 2], ["Shaheed Nagar", 2], ["Raj Bagh", 2], ["Major Mohit Sharma", 2],
    ["Shyam Park", 2], ["Mohan Nagar", 2], ["Arthala", 2], ["Hindon River", 2], ["Shaheed Sthal", 2],
  ],
  Violet: [
    ["Kashmere Gate", 0], ["Lal Quila", 2], ["Jama Masjid", 2], ["Delhi Gate", 2],
    ["ITO", 2], ["Mandi House", 2], ["Janpath", 2], ["Central Secretariat", 2],
    ["Khan Market", 2], ["JLN Stadium", 2], ["Jangpura", 2], ["Lajpat Nagar", 2],
    ["Moolchand", 2], ["Kailash Colony", 2], ["Nehru Place", 2], ["Kalkaji Mandir", 2],
    ["Govind Puri", 2], ["Harkesh Nagar Okhla", 2], ["Jasola Apollo", 2], ["Sarita Vihar", 2],
    ["Mohan Estate", 2], ["Tughlakabad", 2], ["Badarpur Border", 2], ["Sarai", 2],
    ["NHPC Chowk", 2], ["Mewla Maharajpur", 2], ["Sector 28 Faridabad", 2], ["Badkal Mor", 2],
    ["Old Faridabad", 2], ["Neelam Chowk Ajronda", 2], ["Bata Chowk", 2],
    ["Escorts Mujesar", 2], ["Sant Surdas (Sihi)", 2], ["Raja Nahar Singh", 2],
  ],
  Pink: [
    ["Majlis Park", 0], ["Azadpur", 3], ["Shalimar Bagh", 3], ["Netaji Subhash Place", 3],
    ["Shakurpur", 2], ["Punjabi Bagh West", 3], ["ESI Basaidarapur", 2], ["Rajouri Garden", 2],
    ["Mayapuri", 3], ["Naraina Vihar", 2], ["Delhi Cantt", 3], ["Dhaula Kuan", 3],
    ["Durgabai Deshmukh South Campus", 2], ["Sir M. Vishweshwaraiah Moti Bagh", 3],
    ["Bhikaji Cama Place", 2], ["Sarojini Nagar", 2], ["INA", 2], ["South Extension", 2],
    ["Lajpat Nagar", 2], ["Vinobapuri", 2], ["Ashram", 2], ["Sarai Kale Khan Nizamuddin", 3],
    ["Mayur Vihar", 3], ["Mayur Vihar Pocket 1", 2], ["Trilokpuri Sanjay Lake", 2],
    ["East Vinod Nagar Mayur Vihar II", 2], ["Mandawali West Vinod Nagar", 2],
    ["IP Extension", 2], ["Anand Vihar", 3], ["Karkarduma", 2], ["Karkarduma Court", 2],
    ["Krishna Nagar", 2], ["East Azad Nagar", 2], ["Welcome", 2], ["Jafrabad", 2],
    ["Maujpur", 2], ["Gokulpuri", 2], ["Johri Enclave", 2], ["Shiv Vihar", 2],
  ],
  Magenta: [
    ["Janakpuri West", 0], ["Dabri Mor", 2], ["Dashrathpuri", 2], ["Palam", 2],
    ["Sadar Bazar Cantonment", 3], ["Terminal 1 IGI Airport", 3], ["Shankar Vihar", 3],
    ["Vasant Vihar", 3], ["Munirka", 2], ["R.K. Puram", 2], ["IIT Delhi", 2],
    ["Hauz Khas", 2], ["Panchsheel Park", 2], ["Chirag Delhi", 2], ["Greater Kailash", 2],
    ["Nehru Enclave", 2], ["Kalkaji Mandir", 2], ["Okhla NSIC", 2], ["Sukhdev Vihar", 2],
    ["Jamia Millia Islamia", 2], ["Okhla Vihar", 2], ["Jasola Vihar Shaheen Bagh", 3],
    ["Kalindi Kunj", 3], ["Okhla Bird Sanctuary", 3], ["Botanical Garden", 3],
  ],
  Green: [
    ["Inderlok", 0], ["Ashok Park Main", 2], ["Punjabi Bagh", 2], ["Shivaji Park", 2],
    ["Madipur", 2], ["Paschim Vihar East", 2], ["Paschim Vihar West", 2], ["Peeragarhi", 2],
    ["Udyog Nagar", 2], ["Surajmal Stadium", 2], ["Nangloi", 2], ["Nangloi Railway Station", 2],
    ["Rajdhani Park", 2], ["Mundka", 2], ["Mundka Industrial Area", 2], ["Ghevra", 3],
    ["Tikri Kalan", 3], ["Tikri Border", 3], ["Pandit Shree Ram Sharma", 3],
    ["Bahadurgarh City", 2], ["Brigadier Hoshiar Singh", 2],
  ],
  Orange: [
    ["New Delhi", 0], ["Shivaji Stadium", 4], ["Dhaula Kuan", 6], ["Delhi Aerocity", 6],
    ["IGI Airport", 4], ["Dwarka Sector 21", 5], ["Yashobhoomi Dwarka Sector 25", 3],
  ],
  Grey: [
    ["Dwarka", 0], ["Nangli", 3], ["Najafgarh", 4], ["Dhansa Bus Stand", 3],
  ],
};

// Build timelines, graph, and station->lines mapping
const lineTimelines = {};
const metroGraph = {};
const stationLines = {};
const allStationSet = new Set();

for (const [lineName, stops] of Object.entries(LINE_SEQUENCES)) {
  let cum = 0;
  const tl = [];
  for (let i = 0; i < stops.length; i++) {
    const [name, segMin] = stops[i];
    cum += segMin;
    tl.push({ name, cumMin: cum });
    allStationSet.add(name);
    if (!stationLines[name]) stationLines[name] = [];
    if (!stationLines[name].includes(lineName)) stationLines[name].push(lineName);
    if (!metroGraph[name]) metroGraph[name] = [];
    if (i > 0) {
      const prev = stops[i - 1][0];
      metroGraph[prev].push({ to: name, line: lineName, minutes: segMin });
      metroGraph[name].push({ to: prev, line: lineName, minutes: segMin });
    }
  }
  lineTimelines[lineName] = tl;
}

const ALL_STATIONS = Array.from(allStationSet).sort();
const SERVICE_START_MIN = 330; // 05:30
const SERVICE_END_MIN = 1410; // 23:30
const TRANSFER_PENALTY_MIN = 4.0;

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function formatHHMM(totalMins) {
  const minsInDay = ((Math.floor(totalMins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(minsInDay / 60);
  const m = String(minsInDay % 60).padStart(2, "0");
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 || 12;
  return `${h12}:${m} ${period}`;
}

function formatDuration(mins) {
  const total = Math.round(Number(mins) || 0);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h <= 0) return `${m} min`;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}

function isPeakHour(dateObj) {
  const day = dateObj.getDay();
  const isWeekday = day >= 1 && day <= 5;
  const hour = dateObj.getHours();
  return isWeekday && ((hour >= 8 && hour < 11) || (hour >= 17 && hour < 20));
}

function getHeadway(lineName, dateObj) {
  const meta = LINE_META[lineName] || { peak: 5, offPeak: 7 };
  return isPeakHour(dateObj) ? meta.peak : meta.offPeak;
}

function getDirectionAndPlatform(lineName, fromStation, toStation) {
  const tl = lineTimelines[lineName];
  if (!tl || tl.length < 2) return { towards: "Terminal", platform: "PF 1" };
  const fromIdx = tl.findIndex((s) => s.name === fromStation);
  const toIdx = tl.findIndex((s) => s.name === toStation);
  const isForward = fromIdx !== -1 && toIdx !== -1 ? toIdx >= fromIdx : true;
  const terminal = isForward ? tl[tl.length - 1].name : tl[0].name;
  return { towards: terminal, platform: isForward ? "PF 1 (est.)" : "PF 2 (est.)" };
}

function estimateFare(stops) {
  if (stops <= 1) return "₹10";
  if (stops <= 3) return "₹20";
  if (stops <= 6) return "₹30";
  if (stops <= 10) return "₹40";
  if (stops <= 15) return "₹50";
  return "₹60";
}

function findFastestRoute(startInput, endInput, departureDate) {
  const lookup = {};
  ALL_STATIONS.forEach((s) => (lookup[s.toLowerCase()] = s));
  const src = lookup[startInput.trim().toLowerCase()];
  const dst = lookup[endInput.trim().toLowerCase()];
  if (!src || !dst) return null;

  const pq = [{ cost: 0, station: src, line: null, path: [{ station: src, line: null, elapsed: 0 }] }];
  const best = new Map();

  while (pq.length > 0) {
    pq.sort((a, b) => a.cost - b.cost);
    const curr = pq.shift();
    if (curr.station === dst) {
      const eta = new Date(departureDate.getTime() + curr.cost * 60000);
      const steps = curr.path.map((p, i) => {
        const next = curr.path[i + 1];
        const isChange = i > 0 && i < curr.path.length - 1 && next.line !== p.line;
        return {
          action: i === 0 ? "START" : isChange ? "CHANGE" : "RIDE",
          station: p.station,
          line: p.line,
          changeTo: isChange ? next.line : null,
          elapsed_min: Number(p.elapsed.toFixed(1)),
          lat: STATION_COORDS[p.station]?.[0] ?? null,
          lon: STATION_COORDS[p.station]?.[1] ?? null,
        };
      });
      const legs = [];
      let curLeg = null;
      for (let i = 1; i < steps.length; i++) {
        const prev = steps[i - 1];
        const st = steps[i];
        if (st.action === "CHANGE") {
          if (curLeg) {
            if (st.line === curLeg.line) {
              curLeg.to = st.station;
              curLeg.stops += 1;
              curLeg.endMin = st.elapsed_min;
            }
            legs.push(curLeg);
          }
          const nextStation = steps[i + 1]?.station || st.station;
          const dir = getDirectionAndPlatform(st.changeTo, st.station, nextStation);
          curLeg = {
            line: st.changeTo,
            from: st.station,
            to: st.station,
            stops: 0,
            startMin: st.elapsed_min,
            endMin: st.elapsed_min,
            ...dir,
          };
        } else if (!curLeg || st.line !== curLeg.line) {
          if (curLeg) legs.push(curLeg);
          const dir = getDirectionAndPlatform(st.line, prev.station, st.station);
          curLeg = { line: st.line, from: prev.station, to: st.station, stops: 1, startMin: prev.elapsed_min, endMin: st.elapsed_min, ...dir };
        } else {
          curLeg.to = st.station;
          curLeg.stops += 1;
          curLeg.endMin = st.elapsed_min;
        }
      }
      if (curLeg) legs.push(curLeg);
      const linesUsed = Array.from(new Set(legs.map((l) => l.line)));
      return {
        from: src,
        to: dst,
        stops_count: steps.length - 1,
        total_minutes: Number(curr.cost.toFixed(1)),
        etaTime: formatHHMM(eta.getHours() * 60 + eta.getMinutes()),
        fare: estimateFare(steps.length - 1),
        steps,
        legs,
        linesUsed,
      };
    }
    const key = `${curr.station}||${curr.line}`;
    if (best.has(key) && curr.cost >= best.get(key)) continue;
    best.set(key, curr.cost);

    for (const edge of metroGraph[curr.station] || []) {
      const penalty = curr.line && curr.line !== edge.line ? TRANSFER_PENALTY_MIN : 0;
      const nextCost = curr.cost + edge.minutes + penalty;
      const nextKey = `${edge.to}||${edge.line}`;
      if (!best.has(nextKey) || nextCost < best.get(nextKey)) {
        pq.push({
          cost: nextCost,
          station: edge.to,
          line: edge.line,
          path: [...curr.path, { station: edge.to, line: edge.line, elapsed: nextCost }],
        });
      }
    }
  }
  return null;
}

function getEstimatedTrains(targetLines, atDate) {
  const minsOfDay = atDate.getHours() * 60 + atDate.getMinutes() + atDate.getSeconds() / 60;
  if (minsOfDay < SERVICE_START_MIN || minsOfDay > SERVICE_END_MIN) return [];
  const all = [];
  for (const ln of targetLines) {
    const tl = lineTimelines[ln];
    if (!tl) continue;
    for (const dir of ["forward", "reverse"]) {
      const seq =
        dir === "forward"
          ? tl
          : tl.slice().reverse().map((s) => ({ name: s.name, cumMin: tl[tl.length - 1].cumMin - s.cumMin }));
      const totalDur = seq[seq.length - 1].cumMin;
      const headway = getHeadway(ln, atDate);
      const offset = (minsOfDay - SERVICE_START_MIN) % headway;
      let idx = 0;
      for (let elapsed = offset; elapsed <= totalDur; elapsed += headway) {
        for (let i = 0; i < seq.length - 1; i++) {
          const a = seq[i];
          const b = seq[i + 1];
          if (elapsed >= a.cumMin && elapsed <= b.cumMin) {
            const p = (elapsed - a.cumMin) / Math.max(b.cumMin - a.cumMin, 0.001);
            const c1 = STATION_COORDS[a.name];
            const c2 = STATION_COORDS[b.name];
            if (c1 && c2) {
              all.push({
                id: `${ln}-${dir === "forward" ? "F" : "R"}-${idx + 1}`,
                line: ln,
                dir: dir === "forward" ? "F" : "R",
                from: a.name,
                to: b.name,
                lat: c1[0] + (c2[0] - c1[0]) * p,
                lon: c1[1] + (c2[1] - c1[1]) * p,
              });
            }
            break;
          }
        }
        idx++;
      }
    }
  }
  return all;
}

const SIM_BUSES = [
  { id: "DL1PC-5431", route: "543", lat: 28.6345, lon: 77.221, dLat: 0.0005, dLon: 0.0007 },
  { id: "DL1PC-5438", route: "543", lat: 28.618, lon: 77.272, dLat: -0.0004, dLon: 0.0006 },
  { id: "DL1PD-4192", route: "419", lat: 28.572, lon: 77.239, dLat: 0.0006, dLon: -0.0003 },
  { id: "DL1PC-7640", route: "764", lat: 28.589, lon: 77.11, dLat: 0.0003, dLon: 0.0008 },
];

/* =====================================================================
 * 4. APPLE-STYLE FROSTED STATION PICKER (Replaces black native datalist)
 * ===================================================================== */
function StationPicker({ value, onChange, placeholder, iconColor = "#2563EB" }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = (open ? query : value).trim().toLowerCase();
    if (!q) return ALL_STATIONS.slice(0, 60);
    return ALL_STATIONS.filter((s) => s.toLowerCase().includes(q)).slice(0, 60);
  }, [open, query, value]);

  return (
    <div ref={containerRef} className="relative flex-1 min-w-[145px]">
      <div className="relative flex items-center">
        <span
          className="absolute left-3 w-2.5 h-2.5 rounded-full ring-2 ring-white shadow-sm pointer-events-none"
          style={{ backgroundColor: iconColor }}
        />
        <input
          type="text"
          value={open ? query : value}
          onFocus={() => {
            setOpen(true);
            setQuery("");
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            onChange(e.target.value);
            if (!open) setOpen(true);
          }}
          placeholder={placeholder}
          className="w-full pl-8 pr-8 py-2.5 rounded-2xl bg-white/90 border border-slate-200/90 text-[15px] font-medium text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500 transition-all"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              setQuery("");
            }}
            aria-label="Clear station"
            className="absolute right-2.5 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 mt-2.5 max-h-80 overflow-hidden rounded-[22px] bg-white/90 backdrop-blur-2xl border border-white/60 ring-1 ring-slate-900/10 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.22)] z-[1200] flex flex-col">
          <div className="px-3.5 py-2.5 border-b border-slate-200/70 bg-slate-50/70 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Select Metro Station
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              {filtered.length} shown
            </span>
          </div>
          <div className="overflow-y-auto p-1.5 space-y-0.5">
            {filtered.length === 0 ? (
              <div className="px-3 py-6 text-center text-sm font-medium text-slate-500">
                No matching stations
              </div>
            ) : (
              filtered.map((st) => {
                const lines = stationLines[st] || [];
                const isSelected = value === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      onChange(st);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-left text-[15px] transition-all ${
                      isSelected
                        ? "bg-[#D71920]/10 text-[#B8141A] font-semibold"
                        : "font-medium text-slate-800 hover:bg-slate-200/60 active:scale-[0.99]"
                    }`}
                  >
                    <span className="truncate">{st}</span>
                    <span className="flex items-center gap-1 shrink-0">
                      {lines.map((ln) => (
                        <span
                          key={ln}
                          className="w-2.5 h-2.5 rounded-full border border-white shadow-sm"
                          style={{ backgroundColor: LINE_META[ln]?.color || "#64748b" }}
                          title={`${ln} Line`}
                        />
                      ))}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* =====================================================================
 * 5. MAIN APPLICATION
 * ===================================================================== */
export default function App() {
  const [viewMode, setViewMode] = useState("map"); // "map" | "route"
  const [selectedLine, setSelectedLine] = useState("ALL");
  const [origin, setOrigin] = useState("Chhatarpur");
  const [destination, setDestination] = useState("Noida Electronic City");
  const [activeRoute, setActiveRoute] = useState(null);
  const [routeError, setRouteError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [showBuses, setShowBuses] = useState(false);
  const [busFilter, setBusFilter] = useState("");

  const [realTime, setRealTime] = useState(() => new Date());
  const [simTick, setSimTick] = useState(() => Date.now());
  const [activeMapStyle, setActiveMapStyle] = useState("voyager");
  const [mapMenuOpen, setMapMenuOpen] = useState(false);
  const [leafletReady, setLeafletReady] = useState(false);

  // Live Location Sharing state
  const [shareOpen, setShareOpen] = useState(false);
  const [sharingLive, setSharingLive] = useState(false);
  const [simulatePartner, setSimulatePartner] = useState(false);
  const [myLocation, setMyLocation] = useState(null); // { lat, lon, label }
  const [partnerLocation, setPartnerLocation] = useState(null); // { lat, lon, label }
  const [partnerLatInput, setPartnerLatInput] = useState("");
  const [partnerLonInput, setPartnerLonInput] = useState("");
  const [partnerNameInput, setPartnerNameInput] = useState("Partner");
  const [copiedLink, setCopiedLink] = useState(false);
  const [locationError, setLocationError] = useState("");

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const linesGroupRef = useRef(null);
  const routeGroupRef = useRef(null);
  const trainsGroupRef = useRef(null);
  const trainMarkersRef = useRef(new Map());
  const busesGroupRef = useRef(null);
  const busMarkersRef = useRef(new Map());
  const myLocMarkerRef = useRef(null);
  const partnerMarkerRef = useRef(null);
  const partnerLinkLineRef = useRef(null);
  const watchIdRef = useRef(null);

  useEffect(() => {
    if (window.L) {
      setLeafletReady(true);
      return;
    }
    if (!document.querySelector('link[href*="leaflet.css"]')) {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(css);
    }

    const existingScript = document.querySelector('script[src*="leaflet.js"]');
    if (existingScript) {
      existingScript.addEventListener("load", () => setLeafletReady(true), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => setLeafletReady(true);
    document.body.appendChild(script);
  }, []);

  // Active simulated date (changes every 3s instead of every 1s)
  const activeDate = useMemo(() => new Date(simTick), [simTick]);

  // Real-time distance between you and your partner
  const distanceKm = useMemo(() => {
    if (!myLocation || !partnerLocation) return null;
    return getDistanceKm(
      myLocation.lat,
      myLocation.lon,
      partnerLocation.lat,
      partnerLocation.lon
    );
  }, [myLocation, partnerLocation]);

  // Initialize Leaflet Map (attributionControl: false hides Leaflet/OSM text)
  useEffect(() => {
    if (!leafletReady || !mapContainerRef.current || mapRef.current) return;
    const L = window.L;
    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      attributionControl: false,
    }).setView([28.6139, 77.209], 11);

    const initialStyle = MAP_STYLES.find((s) => s.id === activeMapStyle) || MAP_STYLES[0];
    tileLayerRef.current = L.tileLayer(initialStyle.url, { maxZoom: 19 }).addTo(map);

    linesGroupRef.current = L.layerGroup().addTo(map);
    routeGroupRef.current = L.layerGroup().addTo(map);
    trainsGroupRef.current = L.layerGroup().addTo(map);
    busesGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const trainMarkers = trainMarkersRef.current;
    const busMarkers = busMarkersRef.current;
    const handleResize = () => map.invalidateSize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      trainMarkers.clear();
      busMarkers.clear();
      myLocMarkerRef.current = null;
      partnerMarkerRef.current = null;
      partnerLinkLineRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, [leafletReady]);

  // Live 12-hour clock (ticks every 1s) & throttled train/bus sim tick (every 3s)
  useEffect(() => {
    const clockId = setInterval(() => setRealTime(new Date()), 1000);
    const simId = setInterval(() => setSimTick(Date.now()), 3000);
    return () => {
      clearInterval(clockId);
      clearInterval(simId);
    };
  }, []);

  // Switch basemap tiles when the user picks a style from the Layers card
  useEffect(() => {
    if (!mapRef.current || !tileLayerRef.current || !window.L) return;
    const next = MAP_STYLES.find((s) => s.id === activeMapStyle);
    if (next) tileLayerRef.current.setUrl(next.url);
  }, [activeMapStyle]);

  // Draw network metro lines (hidden while a specific route is focused)
  useEffect(() => {
    if (!mapRef.current || !linesGroupRef.current || !window.L) return;
    const L = window.L;
    const group = linesGroupRef.current;
    group.clearLayers();

    if (activeRoute) return;

    const targetLines =
      selectedLine === "ALL" ? Object.keys(lineTimelines) : [selectedLine];

    for (const ln of targetLines) {
      const tl = lineTimelines[ln];
      if (!tl) continue;
      const color = LINE_META[ln]?.color || "#3b82f6";
      const pts = tl.map((s) => STATION_COORDS[s.name]).filter(Boolean);
      if (pts.length > 1) {
        L.polyline(pts, {
          color,
          weight: selectedLine === "ALL" ? 3 : 4.5,
          opacity: selectedLine === "ALL" ? 0.72 : 0.9,
          lineJoin: "round",
        }).addTo(group);
      }
      for (const st of tl) {
        const c = STATION_COORDS[st.name];
        if (!c) continue;
        L.circleMarker(c, {
          radius: selectedLine === "ALL" ? 2.8 : 4,
          fillColor: "#ffffff",
          color,
          weight: 1.5,
          fillOpacity: 1,
        })
          .bindTooltip(`<b>${st.name}</b><br/>${ln} Line`, {
            direction: "top",
            offset: [0, -6],
          })
          .addTo(group);
      }
    }
  }, [leafletReady, selectedLine, activeRoute]);

  // Highlight active route polyline & station dots (and fitBounds cleanly)
  useEffect(() => {
    if (!mapRef.current || !routeGroupRef.current || !window.L) return;
    const L = window.L;
    const group = routeGroupRef.current;
    group.clearLayers();

    if (!activeRoute) return;

    const boundsPts = [];
    for (let i = 0; i < activeRoute.steps.length - 1; i++) {
      const a = activeRoute.steps[i];
      const b = activeRoute.steps[i + 1];
      if (a.lat == null || b.lat == null) continue;
      const pts = [
        [a.lat, a.lon],
        [b.lat, b.lon],
      ];
      boundsPts.push(...pts);
      L.polyline(pts, { color: "#ffffff", weight: 9, opacity: 0.7 }).addTo(group);
      L.polyline(pts, {
        color: LINE_META[b.line]?.color || "#D71920",
        weight: 5,
        opacity: 1,
      }).addTo(group);
    }

    activeRoute.steps.forEach((step, idx) => {
      if (step.lat == null) return;
      const isStart = idx === 0;
      const isEnd = idx === activeRoute.steps.length - 1;
      const isChange = step.action === "CHANGE";
      const lineColor = LINE_META[step.changeTo || step.line]?.color || "#D71920";
      const fillColor = isStart
        ? "#10B981"
        : isEnd
        ? "#D71920"
        : isChange
        ? "#F59E0B"
        : "#FFFFFF";
      const strokeColor = isStart || isEnd || isChange ? "#FFFFFF" : lineColor;

      L.circleMarker([step.lat, step.lon], {
        radius: isStart || isEnd ? 8.5 : isChange ? 7 : 4.5,
        fillColor,
        color: strokeColor,
        weight: isStart || isEnd || isChange ? 2.5 : 2,
        fillOpacity: 1,
      })
        .bindTooltip(
          `<b>${step.station}</b><br/>${
            isStart
              ? "Start"
              : isEnd
              ? "Destination"
              : isChange
              ? `Change to ${step.changeTo} Line`
              : `${step.line} Line`
          }${isStart ? "" : ` (+${formatDuration(step.elapsed_min)})`}`,
          { direction: "top", offset: [0, -8] }
        )
        .addTo(group);
    });

    if (boundsPts.length) {
      mapRef.current.fitBounds(L.latLngBounds(boundsPts), { padding: [52, 52] });
    }
  }, [leafletReady, activeRoute]);

  // Reuse Leaflet train markers in-place to minimize memory churn
  useEffect(() => {
    if (!mapRef.current || !trainsGroupRef.current || !window.L) return;
    const L = window.L;
    const group = trainsGroupRef.current;
    const markerMap = trainMarkersRef.current;

    const targetLines = activeRoute
      ? activeRoute.linesUsed
      : selectedLine === "ALL"
      ? Object.keys(lineTimelines)
      : [selectedLine];

    const trains = getEstimatedTrains(targetLines, activeDate);
    const activeIds = new Set();

    for (const tr of trains) {
      activeIds.add(tr.id);
      const popupHtml = `<b>${tr.id}</b> (${tr.line} Line)<br/>${tr.from} → ${tr.to}`;
      const existing = markerMap.get(tr.id);
      if (existing) {
        existing.setLatLng([tr.lat, tr.lon]).setPopupContent(popupHtml);
      } else {
        const color = LINE_META[tr.line]?.color || "#2563EB";
        const icon = L.divIcon({
          className: "",
          html: `<div style="width:20px;height:20px;border-radius:999px;background:${color};border:2px solid #fff;color:#fff;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(15,23,42,0.35);">${tr.dir}</div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });
        const marker = L.marker([tr.lat, tr.lon], { icon })
          .bindPopup(popupHtml)
          .addTo(group);
        markerMap.set(tr.id, marker);
      }
    }

    for (const [id, marker] of markerMap.entries()) {
      if (!activeIds.has(id)) {
        group.removeLayer(marker);
        markerMap.delete(id);
      }
    }
  }, [leafletReady, selectedLine, activeRoute, activeDate]);

  // Read shared partner location from URL query params (?lat=...&lng=...&name=...)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const latRaw = params.get("lat");
      const lngRaw = params.get("lng");
      const lat = latRaw?.trim() ? Number(latRaw) : NaN;
      const lng = lngRaw?.trim() ? Number(lngRaw) : NaN;
      const rawName = (params.get("name") || "Partner").trim().slice(0, 32);
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180
      ) {
        setPartnerLocation({ lat, lon: lng, label: rawName || "Partner" });
        setShareOpen(true);
      }
    } catch {}
  }, []);

  // Toggle live GPS watchPosition (with clean fallback if blocked in sandbox)
  useEffect(() => {
    if (!sharingLive) {
      if (watchIdRef.current != null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported in this browser. Use Simulate or enter coordinates.");
      setSharingLive(false);
      return;
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setMyLocation({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lon: Number(pos.coords.longitude.toFixed(6)),
          label: "You (Live)",
        });
        setLocationError("");
      },
      () => {
        setLocationError("Location permission denied or blocked. Tap 'Simulate GPS' to preview.");
        setSharingLive(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    return () => {
      if (watchIdRef.current != null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [sharingLive]);

  // Gently simulate partner movement inside the map when Simulate Partner is toggled on
  useEffect(() => {
    if (!simulatePartner) return;
    const base = STATION_COORDS[destination] || [28.6279, 77.3769];
    const angle = simTick / 9000;
    const lat = Number((base[0] + Math.sin(angle) * 0.008).toFixed(6));
    const lon = Number((base[1] + Math.cos(angle) * 0.008).toFixed(6));
    setPartnerLocation({
      lat,
      lon,
      label: partnerNameInput.trim().slice(0, 32) || "Partner",
    });
  }, [simulatePartner, simTick, destination, partnerNameInput]);

  // Render or update "My Live Location" pulsing marker
  useEffect(() => {
    if (!mapRef.current || !window.L) return;
    const L = window.L;
    if (!myLocation) {
      if (myLocMarkerRef.current) {
        mapRef.current.removeLayer(myLocMarkerRef.current);
        myLocMarkerRef.current = null;
      }
      return;
    }
    const popupHtml = `<b>${escapeHtml(myLocation.label)}</b><br/>${myLocation.lat.toFixed(5)}, ${myLocation.lon.toFixed(5)}`;
    if (myLocMarkerRef.current) {
      myLocMarkerRef.current.setLatLng([myLocation.lat, myLocation.lon]).setPopupContent(popupHtml);
    } else {
      const icon = L.divIcon({
        className: "",
        html: `<div style="position:relative;width:18px;height:18px;display:flex;align-items:center;justify-content:center;">
          <span style="position:absolute;width:18px;height:18px;border-radius:999px;background:rgba(37,99,235,0.28);animation:ping 1.6s cubic-bezier(0,0,0.2,1) infinite;"></span>
          <span style="width:12px;height:12px;border-radius:999px;background:#2563EB;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(15,23,42,0.35);"></span>
        </div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      myLocMarkerRef.current = L.marker([myLocation.lat, myLocation.lon], { icon })
        .bindPopup(popupHtml)
        .addTo(mapRef.current);
    }
  }, [leafletReady, myLocation]);

  // Render or update "Partner Location" pin marker
  useEffect(() => {
    if (!mapRef.current || !window.L) return;
    const L = window.L;
    if (!partnerLocation) {
      if (partnerMarkerRef.current) {
        mapRef.current.removeLayer(partnerMarkerRef.current);
        partnerMarkerRef.current = null;
      }
      return;
    }
    const popupHtml = `<b>${escapeHtml(partnerLocation.label)}</b><br/>${partnerLocation.lat.toFixed(5)}, ${partnerLocation.lon.toFixed(5)}`;
    if (partnerMarkerRef.current) {
      partnerMarkerRef.current.setLatLng([partnerLocation.lat, partnerLocation.lon]).setPopupContent(popupHtml);
    } else {
      const icon = L.divIcon({
        className: "",
        html: `<div style="display:flex;flex-direction:column;align-items:center;">
          <div style="width:16px;height:16px;border-radius:999px;background:#EC4899;border:2.5px solid #fff;box-shadow:0 2px 8px rgba(236,72,153,0.5);"></div>
          <div style="margin-top:2px;padding:1px 6px;border-radius:999px;background:#fff;border:1px solid #f9a8d4;font-size:10px;font-weight:700;color:#be185d;white-space:nowrap;box-shadow:0 1px 4px rgba(15,23,42,0.15);">${escapeHtml(partnerLocation.label)}</div>
        </div>`,
        iconSize: [60, 32],
        iconAnchor: [30, 8],
      });
      partnerMarkerRef.current = L.marker([partnerLocation.lat, partnerLocation.lon], { icon })
        .bindPopup(popupHtml)
        .addTo(mapRef.current);
    }
  }, [leafletReady, partnerLocation]);

  // Draw dashed connecting line between My Location & Partner Location
  useEffect(() => {
    if (!mapRef.current || !window.L) return;
    const L = window.L;
    if (!myLocation || !partnerLocation) {
      if (partnerLinkLineRef.current) {
        mapRef.current.removeLayer(partnerLinkLineRef.current);
        partnerLinkLineRef.current = null;
      }
      return;
    }
    const pts = [
      [myLocation.lat, myLocation.lon],
      [partnerLocation.lat, partnerLocation.lon],
    ];
    if (partnerLinkLineRef.current) {
      partnerLinkLineRef.current.setLatLngs(pts);
    } else {
      partnerLinkLineRef.current = L.polyline(pts, {
        color: "#EC4899",
        weight: 2.5,
        dashArray: "6 8",
        opacity: 0.85,
      }).addTo(mapRef.current);
    }
  }, [leafletReady, myLocation, partnerLocation]);

  const handleCopyShareLink = useCallback(async () => {
    if (!myLocation) return;
    const url = new URL(window.location.href);
    url.searchParams.set("lat", String(myLocation.lat));
    url.searchParams.set("lng", String(myLocation.lon));
    url.searchParams.set("name", "Shared Location");
    const link = url.toString();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(link);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = link;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        textarea.remove();
        if (!copied) throw new Error("Copy command failed");
      }
      setLocationError("");
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setLocationError("Unable to copy the share link. Copy it from the address bar instead.");
    }
  }, [myLocation]);

  const handleSimulateMyLocation = useCallback(() => {
    const coord = STATION_COORDS[origin] || [28.6328, 77.2197];
    const loc = { lat: coord[0], lon: coord[1], label: `You (${origin || "Live"})` };
    setMyLocation(loc);
    setLocationError("");
    mapRef.current?.flyTo([loc.lat, loc.lon], 13, { duration: 0.6 });
  }, [origin]);

  const handleFitBothLocations = useCallback(() => {
    if (!mapRef.current || !window.L || !myLocation || !partnerLocation) return;
    mapRef.current.fitBounds(
      window.L.latLngBounds([
        [myLocation.lat, myLocation.lon],
        [partnerLocation.lat, partnerLocation.lon],
      ]),
      { padding: [64, 64] }
    );
  }, [myLocation, partnerLocation]);

  const handleSetPartnerLocation = useCallback(() => {
    const lat = partnerLatInput.trim() ? Number(partnerLatInput) : NaN;
    const lon = partnerLonInput.trim() ? Number(partnerLonInput) : NaN;
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      setLocationError("Enter valid latitude (-90 to 90) & longitude (-180 to 180).");
      return;
    }
    setSimulatePartner(false);
    setLocationError("");
    setPartnerLocation({
      lat,
      lon,
      label: partnerNameInput.trim().slice(0, 32) || "Partner",
    });
    mapRef.current?.flyTo([lat, lon], 13, { duration: 0.6 });
  }, [partnerLatInput, partnerLonInput, partnerNameInput]);

  // Render or update live buses overlay
  useEffect(() => {
    if (!mapRef.current || !busesGroupRef.current || !window.L) return;
    const L = window.L;
    const group = busesGroupRef.current;
    const markerMap = busMarkersRef.current;

    if (!showBuses) {
      group.clearLayers();
      markerMap.clear();
      return;
    }

    const step = simTick / 10000;
    const q = busFilter.trim().toLowerCase();
    const activeIds = new Set();

    for (const b of SIM_BUSES) {
      if (q && !b.route.toLowerCase().includes(q)) continue;
      activeIds.add(b.id);
      const lat = b.lat + Math.sin(step + Number(b.route)) * b.dLat * 5;
      const lon = b.lon + Math.cos(step + Number(b.route)) * b.dLon * 5;
      const existing = markerMap.get(b.id);
      if (existing) {
        existing.setLatLng([lat, lon]);
      } else {
        const icon = L.divIcon({
          className: "",
          html: `<div style="width:14px;height:14px;border-radius:4px;background:#0D9488;border:2px solid #fff;box-shadow:0 2px 5px rgba(15,23,42,0.3);"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });
        const marker = L.marker([lat, lon], { icon })
          .bindPopup(`<b>Bus ${b.id}</b><br/>Route: ${b.route}`)
          .addTo(group);
        markerMap.set(b.id, marker);
      }
    }

    for (const [id, marker] of markerMap.entries()) {
      if (!activeIds.has(id)) {
        group.removeLayer(marker);
        markerMap.delete(id);
      }
    }
  }, [leafletReady, showBuses, busFilter, simTick]);

  // Route handlers (memoized to prevent unnecessary child re-renders)
  const runRouteSearch = useCallback(
    (fromVal, toVal) => {
      setRouteError("");
      if (!fromVal.trim() || !toVal.trim()) {
        setRouteError("Please select both origin and destination stations.");
        return;
      }
      const result = findFastestRoute(fromVal, toVal, activeDate);
      if (!result) {
        setRouteError("Route not found. Pick valid stations from the list.");
        setActiveRoute(null);
        return;
      }
      setActiveRoute(result);
      setShareOpen(false);
      setDrawerOpen(true);
    },
    [activeDate]
  );

  const handleFindRoute = useCallback(() => runRouteSearch(origin, destination), [runRouteSearch, origin, destination]);

  const handleSwap = useCallback(() => {
    const nextOrigin = destination;
    const nextDest = origin;
    setOrigin(nextOrigin);
    setDestination(nextDest);
    setRouteError("");
    if (nextOrigin.trim() && nextDest.trim()) {
      runRouteSearch(nextOrigin, nextDest);
    }
  }, [origin, destination, runRouteSearch]);

  const handleClearRoute = useCallback(() => {
    setActiveRoute(null);
    setRouteError("");
    setDrawerOpen(false);
  }, []);

  return (
    <div className="dmrc-app h-[100dvh] w-full flex flex-col bg-slate-100 text-slate-900 font-sans overflow-hidden">
      {/* Glassmorphism Zoom Controls */}
      <style>{`
        .dmrc-app h1,
        .dmrc-app h2,
        .dmrc-app p {
          margin: 0;
        }
        @keyframes ping {
          75%, 100% {
            transform: scale(2);
            opacity: 0;
          }
        }
        .leaflet-control-zoom {
          border: 1px solid rgba(255, 255, 255, 0.75) !important;
          border-radius: 16px !important;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.65) !important;
          backdrop-filter: blur(16px) saturate(180%);
          -webkit-backdrop-filter: blur(16px) saturate(180%);
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14) !important;
        }
        .leaflet-control-zoom a {
          width: 38px !important;
          height: 38px !important;
          line-height: 38px !important;
          background: transparent !important;
          color: #0f172a !important;
          font-size: 20px !important;
          font-weight: 500 !important;
          border: none !important;
          transition: background 0.18s ease, color 0.18s ease;
        }
        .leaflet-control-zoom a:first-child {
          border-bottom: 1px solid rgba(15, 23, 42, 0.1) !important;
        }
        .leaflet-control-zoom a:hover {
          background: rgba(255, 255, 255, 0.55) !important;
          color: #D71920 !important;
        }
      `}</style>
      {/* Header Row */}
      <header className="bg-white/90 backdrop-blur-2xl border-b border-slate-200/80 px-3 sm:px-5 py-2.5 sm:py-3 shadow-sm z-[1050] shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col gap-2">
          {/* Top Row: Original DMRC Logo, Title, Live Clock, View Tabs */}
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <DMRCLogo size={32} />
              <div className="min-w-0">
                <h1 className="text-[15px] sm:text-[18px] font-bold tracking-tight text-slate-900 leading-tight truncate">
                  Delhi Metro Tracker
                </h1>
                <p className="text-[10px] sm:text-[11px] font-medium text-slate-500 truncate hidden xs:block sm:block">
                  Live Simulation • Route Planner • NCR Network
                </p>
              </div>
              <div
                className="flex items-center gap-1 ml-1 sm:ml-2 px-2 sm:px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-[10px] sm:text-[11px] font-semibold tabular-nums shrink-0"
                title="Current local time"
              >
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500 animate-pulse" />
                <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 hidden sm:block" />
                {realTime.toLocaleTimeString([], {
                  hour: "numeric",
                  minute: "2-digit",
                  second: "2-digit",
                  hour12: true,
                })}
              </div>
            </div>

            {/* Segmented Control */}
            <div className="inline-flex shrink-0 p-1 rounded-2xl bg-slate-200/70 border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setViewMode("map");
                  setTimeout(() => mapRef.current?.invalidateSize(), 120);
                }}
                className={`flex items-center justify-center gap-1 px-2 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-semibold transition-all ${
                  viewMode === "map"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <MapIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                By Map
              </button>
              <button
                type="button"
                onClick={() => setViewMode("route")}
                className={`flex items-center justify-center gap-1 px-2 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-semibold transition-all ${
                  viewMode === "route"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <RouteIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                By Route
              </button>
            </div>
          </div>

          {/* Route Search Row */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-2">
            <div className="flex flex-1 items-center gap-1.5 sm:gap-2 min-w-0">
              <StationPicker
                value={origin}
                onChange={setOrigin}
                placeholder="Origin station"
                iconColor="#10B981"
              />
              <button
                type="button"
                onClick={handleSwap}
                title="Swap origin and destination"
                aria-label="Swap origin and destination"
                className="p-2 rounded-2xl bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-50 active:scale-95 shadow-sm transition-all shrink-0"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
              <StationPicker
                value={destination}
                onChange={setDestination}
                placeholder="Destination station"
                iconColor="#D71920"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={handleFindRoute}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 rounded-2xl bg-[#D71920] hover:bg-[#B8141A] active:scale-[0.98] text-white text-sm font-semibold shadow-sm transition-all"
              >
                <Search className="w-4 h-4" />
                Find Route
              </button>
              {activeRoute && (
                <button
                  type="button"
                  onClick={handleClearRoute}
                  className="px-3.5 py-2 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold shadow-sm transition-all"
                >
                  Clear
                </button>
              )}
              <select
                value={selectedLine}
                onChange={(e) => {
                  setSelectedLine(e.target.value);
                  setActiveRoute(null);
                }}
                aria-label="Filter metro line"
                className="px-2.5 py-2 rounded-2xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500/20"
              >
                <option value="ALL">All Lines</option>
                {Object.keys(lineTimelines).map((ln) => (
                  <option key={ln} value={ln}>
                    {ln} Line
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-2xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 shadow-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={showBuses}
                  onChange={(e) => setShowBuses(e.target.checked)}
                  className="accent-teal-600 w-3.5 h-3.5 sm:w-4 sm:h-4"
                />
                <Bus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teal-600" />
                Buses
              </label>
              <button
                type="button"
                onClick={() => setShareOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-2xl border text-xs sm:text-sm font-semibold shadow-sm transition-all ${
                  myLocation || partnerLocation
                    ? "bg-blue-50 border-blue-200 text-blue-700"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Share Live
              </button>
              {showBuses && (
                <input
                  type="text"
                  value={busFilter}
                  onChange={(e) => setBusFilter(e.target.value)}
                  placeholder="Route ID"
                  className="w-20 sm:w-24 px-2.5 sm:px-3 py-2 rounded-2xl bg-white border border-slate-200 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              )}
            </div>
          </div>

          {routeError && (
            <p className="text-sm font-medium text-red-600 bg-red-50 border border-red-200 px-3 py-1.5 rounded-xl">
              {routeError}
            </p>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden">
        {/* Map View */}
        <div className={`absolute inset-0 ${viewMode === "map" ? "block" : "hidden"}`}>
          <div ref={mapContainerRef} className="w-full h-full bg-slate-200" />

          {/* Floating Live Location Sharing Panel */}
          {shareOpen && (
            <div className="absolute top-4 left-4 z-[960] w-72 sm:w-80 p-4 rounded-3xl bg-white/95 backdrop-blur-2xl border border-slate-200/90 shadow-2xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900">
                    Share & Track Live Location
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShareOpen(false)}
                  className="p-1 rounded-full hover:bg-slate-100 text-slate-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* My Live Location Controls */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>My Location</span>
                  {myLocation && (
                    <span className="text-emerald-600 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Active
                    </span>
                  )}
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSharingLive((v) => !v)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
                      sharingLive
                        ? "bg-red-600 text-white hover:bg-red-700"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    {sharingLive ? "Stop GPS" : "Start Live GPS"}
                  </button>
                  <button
                    type="button"
                    onClick={handleSimulateMyLocation}
                    className="py-2 px-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    title="Simulate GPS at origin station"
                  >
                    Simulate
                  </button>
                </div>
                {myLocation && (
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold hover:bg-emerald-100"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedLink ? "Share Link Copied!" : "Copy Share Link for Partner"}
                  </button>
                )}
              </div>

              {/* Distance Pill & Fit Both */}
              {distanceKm != null && (
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-gradient-to-r from-blue-50 to-pink-50 border border-pink-200/70">
                  <span className="text-xs font-bold text-slate-800">
                    Distance apart: <span className="text-pink-700">{distanceKm.toFixed(2)} km</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleFitBothLocations}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Fit Both
                  </button>
                </div>
              )}

              {/* Partner Location Controls */}
              <div className="p-3 rounded-2xl bg-pink-50/50 border border-pink-200/70 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-pink-900">
                  <span>Partner&apos;s Location</span>
                  {simulatePartner && (
                    <span className="text-pink-600 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" />
                      Simulating
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={partnerNameInput}
                  onChange={(e) => setPartnerNameInput(e.target.value)}
                  placeholder="Label (e.g. Partner)"
                  className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-pink-400/30"
                />
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={partnerLatInput}
                    onChange={(e) => setPartnerLatInput(e.target.value)}
                    placeholder="Lat (e.g. 28.63)"
                    className="w-1/2 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-pink-400/30"
                  />
                  <input
                    type="text"
                    value={partnerLonInput}
                    onChange={(e) => setPartnerLonInput(e.target.value)}
                    placeholder="Lon (e.g. 77.22)"
                    className="w-1/2 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-pink-400/30"
                  />
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={handleSetPartnerLocation}
                    className="flex-1 py-1.5 rounded-xl bg-pink-600 text-white text-xs font-semibold hover:bg-pink-700"
                  >
                    Show Partner
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !simulatePartner;
                      setSimulatePartner(next);
                      if (next) {
                        const base = STATION_COORDS[destination] || [28.6279, 77.3769];
                        setPartnerLocation({
                          lat: base[0],
                          lon: base[1],
                          label: partnerNameInput.trim().slice(0, 32) || "Partner",
                        });
                        if (myLocation) {
                          mapRef.current?.fitBounds(
                            window.L.latLngBounds([
                              [myLocation.lat, myLocation.lon],
                              [base[0], base[1]],
                            ]),
                            { padding: [64, 64] }
                          );
                        } else {
                          mapRef.current?.flyTo(base, 13, { duration: 0.6 });
                        }
                      }
                    }}
                    className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                      simulatePartner
                        ? "bg-pink-100 border-pink-300 text-pink-800"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                    title="Simulate partner moving near destination"
                  >
                    {simulatePartner ? "Stop Sim" : "Simulate"}
                  </button>
                  {partnerLocation && (
                    <button
                      type="button"
                      onClick={() => {
                        setSimulatePartner(false);
                        setPartnerLocation(null);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {locationError && (
                <p className="text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-xl">
                  {locationError}
                </p>
              )}
            </div>
          )}

          {/* Active Route Pill */}
          {activeRoute && !drawerOpen && (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="absolute top-4 right-4 z-[950] flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200 shadow-lg text-sm font-semibold text-slate-900 hover:bg-white transition-all"
            >
              <Navigation className="w-4 h-4 text-[#D71920]" />
              {activeRoute.stops_count} stops • ~{formatDuration(activeRoute.total_minutes)}
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          )}

          {/* Google Maps–Style Floating Layers Picker */}
          <div className="absolute bottom-4 right-4 z-[950] flex flex-col items-end gap-2">
            {mapMenuOpen && (
              <div className="p-3 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-2xl w-64">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Map Type
                  </span>
                  <button
                    type="button"
                    onClick={() => setMapMenuOpen(false)}
                    className="p-1 rounded-full hover:bg-slate-100 text-slate-500"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {MAP_STYLES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setActiveMapStyle(st.id);
                        setMapMenuOpen(false);
                      }}
                      className={`flex flex-col items-center gap-1 p-1 rounded-xl border-2 transition-all ${
                        activeMapStyle === st.id
                          ? "border-[#D71920] bg-red-50/50"
                          : "border-transparent hover:border-slate-200"
                      }`}
                    >
                      <div
                        className="w-full h-11 rounded-lg border border-slate-200/80 shadow-inner"
                        style={{ background: st.preview }}
                      />
                      <span className="text-[11px] font-semibold text-slate-700">
                        {st.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setMapMenuOpen((v) => !v)}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200 shadow-lg text-sm font-semibold text-slate-800 hover:bg-white active:scale-95 transition-all"
            >
              <Layers className="w-4 h-4 text-[#D71920]" />
              Layers
            </button>
          </div>
          {/* Slide-Over Itinerary Drawer (Bottom sheet on mobile, right drawer on tablet/desktop) */}
          {drawerOpen && activeRoute && (
            <>
              <div
                className="fixed inset-0 bg-slate-900/20 backdrop-blur-[1px] z-[990] sm:hidden"
                onClick={() => setDrawerOpen(false)}
              />
              <aside className="absolute left-0 right-0 bottom-0 h-[62vh] sm:h-auto sm:left-auto sm:top-0 sm:right-0 sm:bottom-0 w-full sm:w-96 rounded-t-3xl sm:rounded-none bg-white/95 backdrop-blur-2xl border-t sm:border-t-0 sm:border-l border-slate-200 shadow-2xl z-[1000] flex flex-col">
                <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mt-2.5 sm:hidden" />
                <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-slate-200 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Route Itinerary
                    </h2>
                    <p className="text-xs font-medium text-slate-500">
                      {activeRoute.from} → {activeRoute.to}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500 font-medium">Time</div>
                      <div className="text-base font-bold text-slate-900">
                        ~{formatDuration(activeRoute.total_minutes)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500 font-medium">Stops</div>
                      <div className="text-base font-bold text-slate-900">
                        {activeRoute.stops_count}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500 font-medium">Fare</div>
                      <div className="text-base font-bold text-emerald-700">
                        {activeRoute.fare}
                      </div>
                    </div>
                  </div>

                  {activeRoute.legs.map((leg, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm"
                      style={{ borderLeftWidth: 5, borderLeftColor: LINE_META[leg.line]?.color }}
                    >
                      <div className="text-sm font-bold text-slate-900">
                        {leg.line} Line • {leg.stops} stop{leg.stops === 1 ? "" : "s"}
                      </div>
                      <div className="text-xs text-slate-600 mt-1">
                        <b>{leg.from}</b> → <b>{leg.to}</b>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Towards <b>{leg.towards}</b> • <span className="font-semibold text-blue-700">{leg.platform}</span>
                      </div>
                    </div>
                  ))}

                  <div className="pt-2 space-y-1">
                    {activeRoute.steps.map((st, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          if (st.lat != null && mapRef.current) {
                            mapRef.current.flyTo([st.lat, st.lon], 13, { duration: 0.6 });
                          }
                        }}
                        className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-100 cursor-pointer"
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0 border-2 border-white shadow-sm"
                          style={{
                            backgroundColor:
                              idx === 0
                                ? "#10B981"
                                : idx === activeRoute.steps.length - 1
                                ? "#D71920"
                                : LINE_META[st.changeTo || st.line]?.color || "#64748b",
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-[15px] font-medium text-slate-900 truncate">
                            {st.station}
                          </div>
                          <div className="text-xs text-slate-500">
                            {idx === 0
                              ? "Start"
                              : idx === activeRoute.steps.length - 1
                              ? "Destination"
                              : st.changeTo
                              ? `Change to ${st.changeTo} Line`
                              : `${st.line} Line`} • +{formatDuration(st.elapsed_min)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </aside>
            </>
          )}
        </div>

        {/* Dedicated By Route View */}
        <div className={`h-full overflow-y-auto p-4 sm:p-6 ${viewMode === "route" ? "block" : "hidden"}`}>
          <div className="max-w-2xl mx-auto space-y-4">
            {!activeRoute ? (
              <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm text-center">
                <DMRCLogo size={52} />
                <h2 className="text-xl font-bold text-slate-900 mt-4">
                  Plan Your Delhi Metro Journey
                </h2>
                <p className="text-sm text-slate-500 mt-2">
                  Pick your origin and destination stations above, then tap <b>Find Route</b> to see fares, platforms, interchanges, and every stop.
                </p>
              </div>
            ) : (
              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-slate-900">
                    {activeRoute.from} → {activeRoute.to}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode("map");
                      setTimeout(() => mapRef.current?.invalidateSize(), 120);
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
                  >
                    View on Map
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 text-sm font-semibold">
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-800">
                    ~{formatDuration(activeRoute.total_minutes)}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-800">
                    {activeRoute.stops_count} stops
                  </span>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Fare ~{activeRoute.fare}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    ETA {activeRoute.etaTime}
                  </span>
                </div>
                <div className="space-y-3 pt-2">
                  {activeRoute.legs.map((leg, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200"
                      style={{ borderLeftWidth: 5, borderLeftColor: LINE_META[leg.line]?.color }}
                    >
                      <div className="text-base font-bold text-slate-900">
                        Leg {i + 1}: {leg.line} Line ({leg.stops} stop{leg.stops === 1 ? "" : "s"})
                      </div>
                      <div className="text-sm text-slate-700 mt-1">
                        <b>{leg.from}</b> → <b>{leg.to}</b>
                      </div>
                      <div className="text-xs text-slate-600 mt-1">
                        Direction: Towards <b>{leg.towards}</b> • {leg.platform}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Full Station-by-Station Timeline Preview */}
                <div className="pt-4 border-t border-slate-200">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-base font-bold text-slate-900">
                      Full Station Preview ({activeRoute.steps.length} stations)
                    </h3>
                    <span className="text-xs font-medium text-slate-500">
                      Tap any station to locate on map
                    </span>
                  </div>

                  <div className="relative space-y-0">
                    {activeRoute.steps.map((st, idx) => {
                      const isStart = idx === 0;
                      const isEnd = idx === activeRoute.steps.length - 1;
                      const isChange = st.action === "CHANGE";
                      const nextLine = idx < activeRoute.steps.length - 1 ? activeRoute.steps[idx + 1].line : st.line;
                      const lineColor = isStart
                        ? LINE_META[nextLine]?.color || "#10B981"
                        : LINE_META[st.changeTo || st.line]?.color || "#64748b";
                      const dotColor = isStart
                        ? "#10B981"
                        : isEnd
                        ? "#D71920"
                        : isChange
                        ? "#F59E0B"
                        : lineColor;

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            if (st.lat != null && mapRef.current) {
                              setViewMode("map");
                              setTimeout(() => {
                                mapRef.current?.invalidateSize();
                                mapRef.current?.flyTo([st.lat, st.lon], 14, { duration: 0.6 });
                              }, 150);
                            }
                          }}
                          className="w-full flex items-stretch gap-4 text-left px-3 py-1.5 rounded-2xl hover:bg-slate-50 transition-colors group"
                        >
                          {/* Vertical Line & Station Dot */}
                          <div className="relative flex flex-col items-center w-6 shrink-0">
                            <div
                              className={`w-0.5 flex-1 ${isStart ? "bg-transparent" : ""}`}
                              style={{ backgroundColor: isStart ? "transparent" : LINE_META[st.line]?.color || "#cbd5e1" }}
                            />
                            <span
                              className={`rounded-full border-2 border-white shadow-sm shrink-0 z-10 ${
                                isStart || isEnd || isChange ? "w-4 h-4" : "w-3 h-3"
                              }`}
                              style={{ backgroundColor: dotColor }}
                            />
                            <div
                              className={`w-0.5 flex-1 ${isEnd ? "bg-transparent" : ""}`}
                              style={{ backgroundColor: isEnd ? "transparent" : lineColor }}
                            />
                          </div>

                          {/* Station Details Card */}
                          <div className="flex-1 flex items-center justify-between gap-2 py-2 border-b border-slate-100 group-last:border-b-0">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`text-[15px] ${isStart || isEnd || isChange ? "font-bold text-slate-900" : "font-medium text-slate-800"}`}>
                                  {st.station}
                                </span>
                                {isStart && (
                                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                                    Start
                                  </span>
                                )}
                                {isEnd && (
                                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-700">
                                    Destination
                                  </span>
                                )}
                                {isChange && (
                                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                                    Interchange → {st.changeTo} Line
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5">
                                {st.line && (
                                  <span className="inline-flex items-center gap-1">
                                    <span
                                      className="w-2 h-2 rounded-full"
                                      style={{ backgroundColor: LINE_META[st.line]?.color }}
                                    />
                                    {st.line} Line
                                  </span>
                                )}
                                {!isStart && <span>• +{formatDuration(st.elapsed_min)}</span>}
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-slate-400 group-hover:text-[#D71920] shrink-0">
                              Map →
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}