import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Sparkles, Settings, User, CheckCircle2, Copy, Eye, FileText, ExternalLink, X, Key, Loader2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const THEME_COLORS = [
  { name: 'Teal', hex: '#0d9488' },
  { name: 'Đỏ', hex: '#dc2626' },
  { name: 'Xanh dương', hex: '#2563eb' },
  { name: 'Tím', hex: '#7c3aed' },
  { name: 'Xanh lá', hex: '#16a34a' },
  { name: 'Cam', hex: '#ea580c' },
  { name: 'Hồng', hex: '#db2777' },
  { name: 'Indigo', hex: '#4f46e5' },
];

export default function App() {
  // 1. STATE QUẢN LÝ FORM (Tối ưu mặc định cho giáo án chất lượng cao)
  const [formData, setFormData] = useState({
    subject: 'Toán',
    level: 'THCS',
    grade: 'Lớp 6',
    appType: 'Tổng hợp: lý thuyết + bài tập + quiz',
    topic: 'dữ liệu, xác suất thực nghiệm, biểu đồ thống kê',
    themeColor: THEME_COLORS[0],
    notes: 'Thiết kế theo hướng gamification (học qua trò chơi), có hiệu ứng chúc mừng khi làm đúng. Lời giải trắc nghiệm phải giải thích từng bước cặn kẽ.'
  });

  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [activeTab, setActiveTab] = useState('raw');
  const [copied, setCopied] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [selectedModel, setSelectedModel] = useState(() => localStorage.getItem('gemini_model') || 'gemini-3.5-flash');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const handleSaveSettings = () => {
    localStorage.setItem('gemini_api_key', apiKey);
    localStorage.setItem('gemini_model', selectedModel);
    setIsSettingsOpen(false);
  };

  // 2. ĐỘNG CƠ SINH SIÊU PROMPT (SUPER PROMPT ENGINE)
  // Kết hợp sự chặt chẽ của Kỹ thuật và sự chỉn chu của Sư phạm
  const generatePromptText = (data) => {
    const slug = data.topic.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^\w-]/g, '') || 'app';
    
    return `> **Cách dùng:** Dán phần \`CONTEXT\` trước cho AI đọc hiểu, rồi dán phần \`PROMPT\` để AI code.
> Ứng dụng: ${data.subject} - ${data.topic} (${data.level} - ${data.grade})

---

===== CONTEXT =====

Mục đích của ứng dụng này là giúp học sinh tự học, tự luyện tập và đánh giá năng lực của mình một cách trực quan, sinh động thông qua các công cụ tương tác số. Trọng tâm là chủ đề ${data.topic} thuộc môn ${data.subject} chương trình ${data.level} (${data.grade}).

### 1. RÀNG BUỘC KỸ THUẬT & CẤU TRÚC HỆ THỐNG
1. **Framework**: React 18, Vite (Sử dụng Javascript thuần - JSX, KHÔNG dùng TypeScript để tránh lỗi biên dịch).
2. **Kiến trúc**: 100% Client-side, không kết nối cơ sở dữ liệu backend, lưu trữ tiến trình học tập và lịch sử làm quiz bằng \`localStorage\` cục bộ. Deploy ngay lên GitHub Pages hoặc Vercel.
3. **Thư viện bên thứ ba (Chỉ dùng các thư viện siêu nhẹ và ổn định)**:
   - \`lucide-react\`: Cho các icon giao diện trực quan.
   - \`canvas-confetti\`: Hiệu ứng bắn pháo hoa khi hoàn thành bài tập xuất sắc.
   - [Gemini: RẤT QUAN TRỌNG: Nếu chủ đề yêu cầu công thức (Toán, Hóa, Lý), yêu cầu tích hợp \`better-react-mathjax\` để hiển thị LaTeX, quy tắc bọc mathjax.]
   - *CSS Framework*: Sử dụng **Tailwind CSS** tích hợp để đảm bảo giao diện hiện đại, responsive.

### 2. ĐƠN VỊ KIẾN THỨC SƯ PHẠM BẮT BUỘC PHẢI CÓ
[Gemini: Dựa vào kiến thức chuyên môn, phân tích sâu sắc môn ${data.subject}, chủ đề ${data.topic} ở cấp ${data.level} để mô tả các TRANG sau thật CHI TIẾT:]
1. **Lý thuyết tương tác (Interactive Theory)**:
   - [Gemini: Ghi rõ nội dung cốt lõi cần giải thích bằng UI, công thức liên quan.]
2. **Công cụ tương tác trực quan (Interactive Tool / Simulation)**:
   - [Gemini: Dành 70% tư duy ở đây. Vẽ ra kịch bản chi tiết cho 1-2 công cụ hoặc phỏng mô trực quan. Ví dụ: Máy tính đa thức, Phòng thí nghiệm ảo, Sa bàn... Kể tên rõ UI: Có slider nào? input nào? Hệ thống tính toán thế nào? SVG/Canvas vẽ biểu diễn real-time ra sao để chứng minh định lý?]
3. **Luyện tập tương tác từng bước (Guided Practice)**:
   - [Gemini: Mô tả 1-2 dạng bài tập rèn luyện học sinh có thể click/điền vào.]
4. **Trắc nghiệm đánh giá năng lực (Quiz)**:
   - Cần ngân hàng 10 câu hỏi chất lượng cao xoay quanh chủ đề.
   - Có hiển thị giải thích CHI TIẾT ngay khi học sinh chốt đáp án.

---

===== PROMPT =====

Hãy xây dựng một Web App giáo dục hoàn chỉnh có tên **"[Gemini: Điền Tên App vào đây]"** với chủ đề ${data.topic}. Ứng dụng phải được viết bằng **React 18** (JavaScript thuần), hỗ trợ responsive hoàn hảo và bám sát các đặc tả sư phạm trên.

Màu chủ đạo: **${data.themeColor.name} (${data.themeColor.hex})**.
Loại ứng dụng trọng tâm: ${data.appType}
${data.notes ? `\n**GHI CHÚ ĐẶC BIỆT**: ${data.notes}\n` : ''}

### 1. CẤU TRÚC THƯ MỤC DỰ ÁN
Tạo cấu trúc thư mục chuẩn và xuất ra mã nguồn hoàn chỉnh TỪNG file (không để code rỗng):
\`\`\`text
/
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── index.html
├── vercel.json
├── README.md
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── components/
    │   ├── Header.jsx
    │   ├── TheoryTab.jsx
    │   ├── [Gemini: Tên Component Mô Phỏng 1].jsx
    │   ├── [Gemini: Tên Component Mô Phỏng 2].jsx
    │   ├── PracticeTab.jsx
    │   ├── QuizTab.jsx
    │   └── Footer.jsx
    └── data/
        └── quizData.js
\`\`\`

### 2. CHI TIẾT CÁC FILE CẤU HÌNH BẮT BUỘC

#### File: \`package.json\`
\`\`\`json
{
  "name": "${slug}-app",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": { "dev": "vite", "build": "vite build", "preview": "vite preview" },
  "dependencies": { "react": "^18.2.0", "react-dom": "^18.2.0", "lucide-react": "^0.294.0" },
  "devDependencies": { "@vitejs/plugin-react": "^4.2.0", "autoprefixer": "^10.4.16", "postcss": "^8.4.31", "tailwindcss": "^3.3.5", "vite": "^5.0.0" }
}
\`\`\`

#### File: \`vite.config.js\`
\`\`\`javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({ plugins: [react()], server: { port: 3000 } })
\`\`\`

#### File: \`tailwind.config.js\`
\`\`\`javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: { fontFamily: { sans: ['"Be Vietnam Pro"', 'sans-serif'] } } },
  plugins: [],
}
\`\`\`

#### File: \`postcss.config.js\`
\`\`\`javascript
export default { plugins: { tailwindcss: {}, autoprefixer: {} } }
\`\`\`

#### File: \`vercel.json\`
\`\`\`json
{ "rewrites": [ { "source": "/(.*)", "destination": "/index.html" } ] }
\`\`\`

#### File: \`index.html\`
\`\`\`html
<!DOCTYPE html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Học Cụ Trực Quan</title>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- MathJax CDN -->
    <script>
      window.MathJax = { tex: { inlineMath: [['$', '$'], ['\\\\(', '\\\\)']], displayMath: [['$$', '$$'], ['\\\\[', '\\\\]']] }, svg: { fontCache: 'global' } };
    </script>
    <script type="text/javascript" id="MathJax-script" async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js"></script>
  </head>
  <body class="bg-gray-50 text-gray-800 antialiased font-sans">
    <div id="root"></div>
  </body>
</html>
\`\`\`

#### File: \`src/index.css\`
Định nghĩa hệ thống Palette màu **${data.themeColor.name} (Chủ đạo \`${data.themeColor.hex}\`)**
\`\`\`css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --primary: ${data.themeColor.hex};
  --primary-dark: color-mix(in srgb, ${data.themeColor.hex} 80%, black);
  --primary-light: color-mix(in srgb, ${data.themeColor.hex} 20%, white);
  --primary-hover: color-mix(in srgb, ${data.themeColor.hex} 70%, black);
  --accent: #f59e0b;
  --bg-app: #f8fafc;
  --bg-card: #ffffff;
  --text-main: #0f172a;
  --text-muted: #475569;
  --success: #10b981;
  --danger: #ef4444;
}

body { background-color: var(--bg-app); color: var(--text-main); font-family: 'Be Vietnam Pro', sans-serif; overflow-x: hidden; }
.btn-primary { background-color: var(--primary); color: #ffffff; transition: all 0.2s; }
.btn-primary:hover { background-color: var(--primary-hover); }
.text-primary { color: var(--primary); }
\`\`\`

#### File: \`src/main.jsx\`
\`\`\`javascript
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>)
\`\`\`

### 3. YÊU CẦU CHI TIẾT CHO CÁC MODULE CHỨC NĂNG (GIAI ĐOẠN CODE)

[Gemini: ĐÂY LÀ PHẦN QUAN TRỌNG NHẤT, hãy viết rõ các yêu cầu code cho các file:]

#### Nguồn dữ liệu bài tập (src/data/quizData.js)
[Gemini: Yêu cầu AI code xuất ra mảng JS chứa 10 câu trắc nghiệm cực chất lượng về ${data.topic}, có explanation minh họa công thức rõ ràng từng bước.]

#### Điều phối ứng dụng (App.jsx)
[Gemini: Yêu cầu code App quản lý State chuyển tab, render Navbar và Footer.]

#### Các Tab Nội Dung 
- \`TheoryTab.jsx\`: [Gemini: Nội dung lý thuyết chia đoạn mã nguồn Card View, ví dụ thực tế.]
- \`[Tên Component Mô Phỏng].jsx\`: [Gemini: LIỆT KÊ SIÊU CHI TIẾT HỆ THỐNG MÔ PHỎNG SẼ CODE. Khai báo inputs, thanh trượt (slider) ra sao. Hàm \`useEffect\` sẽ tính toán dữ liệu như thế nào. Trình bày JSX Canvas / SVG / Biểu diễn mượt mà để học sinh tương tác học logic môn ${data.subject}. KHÔNG ĐƯỢC LƯỢC BỎ MÃ NGUỒN!]
- \`PracticeTab.jsx\`: [Gemini: Game kéo thả/nhận biết/điền số liệu.]
- \`QuizTab.jsx\`: [Gemini: Lấy dữ liệu từ quizData.js, hệ thống chấm điểm, có Canvas Confetti.]

### 4. TIÊU CHÍ NGHIỆM THU (KHÔNG THỂ THỎA HIỆP)
1. Tuyệt đối hoàn chỉnh 100%, ZERO \`TODO\`. Không cắt xen code.
2. Không sinh ra lỗi Build của Vite.
3. Nếu ứng dụng có môn KHTN, sử dụng \`better-react-mathjax\` mượt mà không lỗi Render.
4. UI hiện đại, hoạt ảnh sinh động.
`;
  };

  useEffect(() => {
    if (formData.themeColor) {
      const hex = formData.themeColor.hex;
      document.documentElement.style.setProperty('--primary', hex);
      document.documentElement.style.setProperty('--primary-dark', `color-mix(in srgb, ${hex} 80%, black)`);
      document.documentElement.style.setProperty('--primary-light', `color-mix(in srgb, ${hex} 20%, white)`);
    }
  }, [formData]);

  const handleGeneratePrompt = async () => {
    if (!apiKey) {
      alert("Vui lòng nhập Gemini API Key trong phần Cài đặt!");
      setIsSettingsOpen(true);
      return;
    }

    setIsGenerating(true);
    setGeneratedPrompt(''); // Clear existing prompt to show loading

    try {
      const ai = new GoogleGenAI({ apiKey: apiKey });
      const promptTemplate = generatePromptText(formData);
      
      const modelPrompt = `Bạn là một Chuyên gia Kỹ thuật và Sư phạm (LX Designer).
Nhiệm vụ của bạn là viết lại và hoàn chỉnh một SIÊU PROMPT để đưa cho một trợ lý lập trình (như tôi) tạo ra một ứng dụng giáo dục Web App.

Người dùng đã nhập form yêu cầu tạo ứng dụng với thông tin sau:
- Môn học: ${formData.subject}
- Cấp học: ${formData.level} (${formData.grade})
- Loại: ${formData.appType}
- Chủ đề: ${formData.topic}
- Ghi chú: ${formData.notes}

Dưới đây là một CẤU TRÚC MẪU của một siêu prompt. Ở những chỗ có ngoặc vuông bắt đầu bằng chữ [Gemini: ...], đó là NHIỆM VỤ CỦA BẠN. Hãy dựa trên hiểu biết chuyên sâu của bạn về môn học, giáo dục và lập trình thuật toán để ĐIỀN THÔNG TIN CHI TIẾT vào các vị trí đó (thay đổi tên file, mô tả kịch bản tương tác, tính toán mô phỏng). KHÔNG in lại chữ [Gemini: ...]. Các nội dung bạn chắp bút phải rất chi tiết, mô tả trực diện như "Thanh kéo thay đổi lực...", "Biểu đồ quạt svg tính góc...".

Dành sự sáng tạo lớn để viết cặn kẽ kịch bản mô phỏng tương tác (ở phần 3. ĐẶC TẢ NỘI DUNG SƯ PHẠM) và (phần 3. YÊU CẦU CHI TIẾT THEO MODULE COMPONENT).

Giữ nguyên toàn bộ khối mã \`package.json\`, \`index.html\`, \`vite.config.js\`... có trong file mẫu, tuyệt đối không lược bỏ.

CẤU TRÚC MẪU CHO Bạn TÙY BIẾN:
${promptTemplate}

Hãy trả về TOÀN BỘ prompt đã hoàn thiện. Bắt đầu ngay từ "> **Cách dùng:**...". KHÔNG bao bọc bằng thẻ markdown gạch chéo lớn ở bên ngoài.`;

      const response = await ai.models.generateContent({
          model: selectedModel,
          contents: modelPrompt,
      });

      let text = response.text;
      if (text.startsWith('\`\`\`markdown')) {
          text = text.replace(/^\`\`\`markdown\n/g, '').replace(/\n\`\`\`$/g, '');
      } else if (text.startsWith('\`\`\`')) {
          text = text.replace(/^\`\`\`\n/g, '').replace(/\n\`\`\`$/g, '');
      }

      setGeneratedPrompt(text.trim());
      setActiveTab('raw');
    } catch (error) {
      console.error(error);
      alert("Đã xảy ra lỗi khi tạo prompt: " + (error.message || "Unknown error"));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    setShowToast(true);
    setTimeout(() => setCopied(false), 2000);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center bg-slate-50 relative overflow-hidden transition-colors duration-500">
      {/* Đồ họa nền */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[10%] -left-[10%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[100px] transition-colors duration-500"></div>
        <div className="absolute top-[20%] -right-[10%] w-[400px] h-[400px] rounded-full bg-primary/5 blur-[100px] transition-colors duration-500"></div>
        <div className="absolute -bottom-[20%] left-[20%] w-[600px] h-[600px] rounded-full bg-primary/10 blur-[120px] transition-colors duration-500"></div>
      </div>

      {/* HEADER TỔNG */}
      <div className="w-full max-w-7xl relative z-10">
        <header className="bg-primary/95 backdrop-blur-md border border-white/20 text-white rounded-2xl p-4 flex flex-col md:flex-row justify-between items-center shadow-lg shadow-black/5 mb-4 transition-colors duration-300">
          <div className="flex items-center gap-3 mb-4 md:mb-0">
            <div className="bg-white/20 p-2 rounded-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Prompt Studio</h1>
              <p className="text-primary-light text-sm">Tạo siêu prompt app giáo dục — chuẩn sư phạm & kỹ thuật</p>
            </div>
          </div>
          
          <div className="flex gap-3">
            <button className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full text-sm font-medium transition duration-200">
              AI Studio <ExternalLink className="w-4 h-4" />
            </button>
            <button onClick={() => setIsSettingsOpen(true)} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full text-sm font-medium transition duration-200">
              <Settings className="w-4 h-4" /> Cài đặt
            </button>
            <button className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-2 py-1 pr-4 rounded-full text-sm font-medium transition duration-200">
              <div className="bg-white/30 p-1 rounded-full"><User className="w-4 h-4" /></div>
              <ExternalLink className="w-4 h-4 ml-1" />
            </button>
          </div>
        </header>

        {/* TRẠNG THÁI STATUS */}
        <button onClick={() => setIsSettingsOpen(true)} className="bg-white/80 hover:bg-white backdrop-blur-sm px-4 py-2 rounded-full inline-flex items-center gap-2 text-sm font-medium text-slate-700 shadow-sm border border-slate-200 mb-6 transition-all cursor-pointer">
          <span className={`w-2 h-2 rounded-full ${apiKey ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></span>
          {apiKey ? 'Đã có API key' : 'Chưa nhập API key'} · Model: <span className="text-primary font-bold transition-colors duration-300">{selectedModel}</span>
        </button>

        {/* MAIN LAYOUT 2 CỘT */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          
          {/* CỘT TRÁI: FORM NHẬP LIỆU */}
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl shadow-black/5 border border-white/60 flex flex-col h-full overflow-hidden ring-1 ring-black/5 relative group">
             <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/10 pointer-events-none" />
            <div className="bg-primary/95 backdrop-blur-sm p-4 text-white flex items-center gap-3 transition-colors duration-300 shadow-sm relative z-10 border-b border-primary/20">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold shadow-inner">1</div>
              <div>
                <h2 className="font-bold text-lg">Mô tả app bạn muốn tạo</h2>
                <p className="text-sm text-primary-light">Chọn môn, chương trình và chủ đề – phần còn lại để Studio lo.</p>
              </div>
            </div>
            
            <div className="p-6 space-y-5 flex-1 flex flex-col relative z-10">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Môn học</label>
                  <select 
                    className="w-full border border-slate-200 hover:border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                    value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})}
                  >
                    <option>Toán</option><option>Vật Lý</option><option>Hóa Học</option>
                    <option>Sinh Học</option><option>Khoa học Tự nhiên</option><option>Tiếng Anh</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Chương trình / Cấp học</label>
                  <select 
                    className="w-full border border-slate-200 hover:border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                    value={formData.level} onChange={e => setFormData({...formData, level: e.target.value})}
                  >
                    <option>Tiểu học</option><option>THCS</option><option>THPT</option><option>Đại học</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Khối / lớp / trình độ</label>
                  <input 
                    type="text" placeholder="VD: Lớp 6, Lớp 8..."
                    className="w-full border border-slate-200 hover:border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                    value={formData.grade} onChange={e => setFormData({...formData, grade: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Loại ứng dụng</label>
                  <input 
                    list="appTypeOptions"
                    placeholder="Chọn hoặc tự nhập..."
                    className="w-full border border-slate-200 hover:border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors mb-2"
                    value={formData.appType} onChange={e => setFormData({...formData, appType: e.target.value})}
                  />
                  <datalist id="appTypeOptions">
                    <option value="Bài học tương tác (lý thuyết + ví dụ)" />
                    <option value="Trắc nghiệm / Quiz có chấm điểm" />
                    <option value="Flashcard ôn tập từ/khái niệm" />
                    <option value="Mô phỏng trực quan (biểu đồ/canvas)" />
                    <option value="Công cụ giải bài / máy tính chuyên đề" />
                    <option value="Trò chơi học tập (gamified)" />
                    <option value="Tổng hợp: lý thuyết + bài tập + quiz" />
                  </datalist>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[
                      "Bài học tương tác",
                      "Trắc nghiệm / Quiz",
                      "Flashcard",
                      "Mô phỏng trực quan",
                      "Công cụ giải bài",
                      "Trò chơi học tập",
                      "Tổng hợp: lý thuyết + bài tập + quiz"
                    ].map(type => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({...formData, appType: type})}
                        className={`px-2.5 py-1 text-xs rounded-full border transition-colors ${
                          formData.appType === type 
                            ? 'bg-primary text-white border-primary' 
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-primary/50 hover:bg-primary/5'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Chủ đề trọng tâm</label>
                <input 
                  type="text" placeholder="VD: dữ liệu, xác suất, phân số, hình học..."
                  className="w-full border border-slate-200 hover:border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                  value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})}
                />
              </div>

              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Tông màu giao diện</label>
                <div className="flex flex-wrap items-center gap-3">
                  {THEME_COLORS.map((color) => (
                    <button
                      key={color.name}
                      onClick={() => setFormData({...formData, themeColor: color})}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-sm ${formData.themeColor.name === color.name ? 'ring-[3px] ring-offset-2 ring-slate-800 scale-110' : ''}`}
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    >
                      {formData.themeColor.name === color.name && <CheckCircle2 className="w-5 h-5 text-white opacity-90 drop-shadow-sm" />}
                    </button>
                  ))}
                  <span className="text-sm text-slate-600 font-medium ml-2 px-3 py-1 bg-white rounded-md shadow-sm border border-slate-100">
                    {formData.themeColor.name}
                  </span>
                </div>
              </div>

              <div className="flex-1 flex flex-col">
                <label className="block text-sm font-semibold text-slate-700 mb-1">Ghi chú & Yêu cầu Sư phạm (Rất quan trọng)</label>
                <textarea 
                  rows="4"
                  placeholder="VD: Thiết kế theo hướng học qua trò chơi, lời giải phải cặn kẽ..."
                  className="w-full flex-1 border border-slate-200 hover:border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none transition-colors"
                  value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})}
                ></textarea>
              </div>

              <button 
                onClick={handleGeneratePrompt}
                disabled={isGenerating}
                className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3.5 rounded-xl shadow-lg shadow-primary/30 transition-all flex items-center justify-center gap-2 mt-auto active:scale-[0.98] disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />} 
                {isGenerating ? 'Đang tạo prompt...' : 'Tạo Siêu Prompt'}
              </button>
            </div>
          </div>

          {/* CỘT PHẢI: KẾT QUẢ PROMPT */}
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl shadow-black/5 border border-white/60 flex flex-col h-[800px] overflow-hidden ring-1 ring-black/5 relative group">
             <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/10 pointer-events-none" />
            <div className="bg-primary/95 backdrop-blur-sm p-4 text-white flex items-center justify-between transition-colors duration-300 shadow-sm relative z-10 border-b border-primary/20">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold shadow-inner">2</div>
                <div>
                  <h2 className="font-bold text-lg">Siêu Prompt của bạn</h2>
                  <p className="text-sm text-primary-light">Dán vào Google AI Studio (Model 1.5 Pro) để tạo app.</p>
                </div>
              </div>
              <button 
                onClick={handleCopy}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition duration-200 shadow-sm ${copied ? 'bg-white text-primary' : 'bg-white/10 hover:bg-white/20 border border-white/30 text-white'}`}
              >
                {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Đã Copy!' : 'Copy prompt'}
              </button>
            </div>

            <div className="flex items-center gap-2 p-3 border-b border-white/50 bg-white/40 relative z-10">
              <button 
                onClick={() => setActiveTab('preview')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${activeTab === 'preview' ? 'bg-primary text-white shadow-md' : 'text-slate-600 hover:bg-slate-200'}`}
              >
                <Eye className="w-4 h-4" /> Xem trước định dạng
              </button>
              <button 
                onClick={() => setActiveTab('raw')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${activeTab === 'raw' ? 'bg-primary text-white shadow-md' : 'text-slate-600 hover:bg-slate-200'}`}
              >
                <FileText className="w-4 h-4" /> Code Raw (Để Copy)
              </button>
            </div>

            <div className="flex-1 p-0 overflow-hidden relative bg-slate-50 flex flex-col">
              {!generatedPrompt && !isGenerating ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center h-full">
                   <div className="w-16 h-16 rounded-full bg-primary/10 mb-4 flex items-center justify-center">
                      <Sparkles className="w-8 h-8 text-primary" />
                   </div>
                   <p className="text-lg font-medium text-slate-500">Chưa có prompt nào được tạo</p>
                   <p className="text-sm mt-2">Hãy điền thông tin bên trái và bấm <strong>Tạo Siêu Prompt</strong> để Gemini thiết kế kịch bản giáo dục cho bạn.</p>
                </div>
              ) : isGenerating ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center h-full">
                   <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                   <p className="text-lg font-medium text-slate-600 animate-pulse">Gemini đang soạn prompt chi tiết...</p>
                </div>
              ) : activeTab === 'raw' ? (
                <textarea 
                  readOnly 
                  className="absolute inset-0 w-full h-full bg-white p-6 font-mono text-[13px] text-slate-700 outline-none resize-none leading-relaxed custom-scrollbar"
                  value={generatedPrompt}
                />
              ) : (
                <div className="absolute inset-0 w-full h-full bg-white p-6 overflow-y-auto custom-scrollbar">
                    <div className="prose prose-sm md:prose-base prose-slate max-w-none 
                        prose-headings:text-slate-800 prose-headings:font-bold 
                        prose-a:text-primary hover:prose-a:text-primary-dark
                        prose-strong:text-slate-800
                        prose-code:text-primary prose-code:bg-primary-light/20 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
                        prose-pre:bg-slate-800 prose-pre:text-white
                        prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:bg-slate-50 prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:rounded-r-lg prose-blockquote:not-italic
                        prose-li:marker:text-primary">
                        <ReactMarkdown>{generatedPrompt}</ReactMarkdown>
                    </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* MODAL CÀI ĐẶT */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 opacity-100 transition-opacity">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform scale-100 transition-transform ring-1 ring-black/5">
            <div className="bg-primary p-4 text-white flex justify-between items-center">
              <h3 className="font-bold flex items-center gap-2"><Settings className="w-5 h-5"/> Cài đặt hệ thống</h3>
              <button onClick={() => setIsSettingsOpen(false)} className="hover:bg-white/20 p-1.5 rounded-lg transition-colors">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-1.5">
                  <Key className="w-4 h-4 text-slate-500"/> Gemini API Key
                </label>
                <input 
                  type="password" 
                  value={apiKey} 
                  onChange={e => setApiKey(e.target.value)} 
                  className="w-full border border-slate-200 hover:border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors text-sm" 
                  placeholder="Nhập API Key của bạn (từ Google AI Studio)..."
                />
                <p className="text-xs text-slate-500 mt-2">API Key được lưu trữ an toàn ngay trên trình duyệt (localStorage) của bạn.</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mô hình (Model)</label>
                <select 
                  value={selectedModel} 
                  onChange={e => setSelectedModel(e.target.value)} 
                  className="w-full border border-slate-200 hover:border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors text-sm"
                >
                  <option value="gemini-3.5-flash">gemini-3.5-flash</option>
                  <option value="gemini-3-flash">gemini-3-flash</option>
                  <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite</option>
                  <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                  <option value="gemini-2.5-pro">gemini-2.5-pro</option>
                </select>
              </div>
              <button 
                onClick={handleSaveSettings} 
                className="w-full bg-primary hover:bg-primary-dark text-white py-3 rounded-xl font-bold shadow-lg shadow-primary/20 transition-colors mt-2 active:scale-[0.98]"
              >
                Lưu Cài Đặt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      <div className={`fixed bottom-6 right-6 z-50 transform transition-all duration-300 ${showToast ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0 pointer-events-none'}`}>
        <div className="bg-slate-800 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-700">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="font-medium text-sm">Đã sao chép vào khay nhớ tạm!</span>
        </div>
      </div>
    </div>
  );
}
