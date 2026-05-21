/* eslint-disable */
/**
 * 🎯 APP.JS - BẢN KHEN PHỐT HỌC SINH 8A1 CÓ TÍNH NĂNG ẨN DANH / HIỆN TÊN
 */

const SUPABASE_URL = "https://ymqojrhnllaphkuhbcml.supabase.co"; // URL chuẩn
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InltcW9qcmhubGxhcGhrdWhiY21sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyNjE4MzIsImV4cCI6MjA5NDgzNzgzMn0.q9C7cviN2cFt-0zwtqkV44ieewVp0wuNmLaxvBJ438c";

const mySupabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// DANH SÁCH 53 CHIẾN THẦN 8A1
const STUDENT_LIST = [
    "Nguyễn Quốc An", "Dương Quỳnh Anh", "Vũ Phương Anh", "Tạ Khánh Băng", "Hoàng Quỳnh Chi", 
    "Đỗ Linh Đan", "Nguyễn Hoàng Dương", "Nguyễn Hoàng Phi Dương", "Nguyễn Thái Bình Dương", 
    "Phùng Ánh Dương", "Bùi Ngân Giang", "Đỗ Hương Giang", "Nguyễn Hà Giang", "Nguyễn Thị Trà Giang", 
    "Đỗ Hoàng Hải", "Nguyễn Văn Hải", "Dương Trung Hiếu", "Ngô Duy Hưng", "Dương Tuấn Huy", 
    "Nguyễn Ngọc Huy", "Nguyễn Bảo Khánh", "Phùng Duy Khánh", "Phạm Nhật Trung Kiên", "Ngô Duy Lân", 
    "Tăng Ngọc Linh", "Phạm Nguyễn Hải Long", "Hà Tuyết Mai", "Nguyễn Hải Minh", "Nguyễn Nguyệt Minh", 
    "Bùi Trà My", "Đỗ Diễm Thảo My", "Nguyễn Ngọc Trà My", "Nguyễn Hải Nam", "Nguyễn Nhật Nam", 
    "Bùi Kim Ngân", "Bùi Thị Minh Ngọc", "Dương Tâm Ngọc", "Hoàng Như Ngọc", "Tạ Hoàng Minh Ngọc", 
    "Nguyễn Thị Tuyết Nhung", "Phùng Nhất Phi", "Phùng Hải Phong", "Vũ Tuấn Phong", "Dương Hoàng Quân", 
    "Nguyễn Minh Quân (19/11)", "Nguyễn Minh Quân (30/10)", "Đỗ Hải Thanh", "Bùi Anh Thư", "Vũ Thu Thủy", 
    "Phùng Minh Trang", "Nguyễn Tuấn Tú", "Nguyễn Minh Tuấn", "Phùng Mạnh Tùng"
];

const studentSelect = document.getElementById("studentSelect");
const typeSelect = document.getElementById("typeSelect");
const submitBtn = document.getElementById("submitBtn");
const reviewComment = document.getElementById("reviewComment");
const reviewsContainer = document.getElementById("reviewsContainer");
const statsContainer = document.getElementById("statsContainer");

const nameInputWrapper = document.getElementById("nameInputWrapper");
const senderNameInput = document.getElementById("senderName");

// 1. Logic ẩn hiện ô điền tên theo nút check
document.querySelectorAll('input[name="identityMode"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        if (e.target.value === 'public') {
            nameInputWrapper.classList.remove('hidden');
        } else {
            nameInputWrapper.classList.add('hidden');
            senderNameInput.value = ""; 
        }
    });
});

// Đổ danh sách 53 học sinh vào thẻ Select
STUDENT_LIST.forEach(name => {
    studentSelect.innerHTML += `<option value="${name}">${name}</option>`;
});

async function fetchStudentReviews() {
    try {
        const { data, error } = await mySupabase
            .from("student_reviews")
            .select("*")
            .order("id", { ascending: false });

        if (error) throw error;
        renderStats(data);
        renderReviews(data);
    } catch (err) {
        console.error("Lỗi fetch dữ liệu:", err.message);
    }
}

function renderStats(reviews) {
    statsContainer.innerHTML = "";
    if (!reviews || reviews.length === 0) return;

    const stats = {};
    reviews.forEach(r => {
        if (!stats[r.student_name]) stats[r.student_name] = { khen: 0, phot: 0 };
        if (r.type === 'khen') stats[r.student_name].khen += 1;
        else stats[r.student_name].phot += 1;
    });

    for (const name in stats) {
        const info = stats[name];
        statsContainer.innerHTML += `
            <div class="bg-gray-800 p-3 rounded-lg border border-gray-700 flex justify-between items-center mb-2">
                <span class="font-bold text-gray-200 text-sm">${name}</span>
                <div class="flex gap-1 text-xs font-black">
                    ${info.khen > 0 ? `<span class="bg-cyan-500 text-gray-900 px-2 py-1 rounded">😇 ${info.khen}</span>` : ''}
                    ${info.phot > 0 ? `<span class="bg-red-500 text-gray-900 px-2 py-1 rounded">🔥 ${info.phot}</span>` : ''}
                </div>
            </div>
        `;
    }
}

function renderReviews(reviews) {
    reviewsContainer.innerHTML = "";
    if (!reviews || reviews.length === 0) {
        reviewsContainer.innerHTML = `<p class="text-gray-500 text-center py-4">Chưa có ai bị lên thớt cả!</p>`;
        return;
    }

    reviews.forEach(r => {
        // Thuật toán tách Tên Gửi và Nội Dung
        let sender = "🕵️ Đặc vụ Ẩn danh";
        let pureComment = r.comment || "";

        if (pureComment.startsWith("[")) {
            const idx = pureComment.indexOf("]");
            if (idx !== -1) { 
                sender = pureComment.substring(1, idx); 
                pureComment = pureComment.substring(idx + 1).trim(); 
            }
        }

        const isAnon = sender.includes("Ẩn danh");
        const senderBadgeColor = isAnon ? "bg-purple-900 text-purple-200" : "bg-green-900 text-green-200";

        const isKhen = r.type === 'khen';
        const tagText = isKhen ? "😇 Tuyên Dương" : "🔥 Bóc Phốt";
        const tagColor = isKhen ? "bg-cyan-900 text-cyan-200" : "bg-red-900 text-red-200";
        const borderQuote = isKhen ? "border-cyan-500" : "border-red-500";

        reviewsContainer.innerHTML += `
            <div class="bg-gray-800 p-4 rounded-xl border border-gray-700 shadow-lg mb-3">
                <div class="flex justify-between items-center mb-2">
                    <span class="text-xs ${tagColor} px-2 py-0.5 rounded-full font-semibold">${tagText}</span>
                    <span class="text-xs ${senderBadgeColor} px-2 py-0.5 rounded-full font-bold font-mono">${sender}</span>
                </div>
                <p class="text-sm text-gray-400 mb-2">Mục tiêu: <span class="text-white font-bold">${r.student_name}</span></p>
                <p class="text-gray-200 text-sm italic bg-gray-950 p-2.5 rounded border-l-4 ${borderQuote}">"${pureComment}"</p>
            </div>
        `;
    });
}

submitBtn.addEventListener("click", async () => {
    const studentName = studentSelect.value;
    const typeValue = typeSelect.value;
    const comment = reviewComment.value.trim();

    // Thuật toán bắt danh tính người gửi
    const identityMode = document.querySelector('input[name="identityMode"]:checked').value;
    let displayName = "🕵️ Đặc vụ Ẩn danh";
    
    if (identityMode === 'public') {
        const inputName = senderNameInput.value.trim();
        if (!inputName) return alert("🚨 Đã chọn Hiện tên thì phải điền tên vào chứ đồng chí!");
        displayName = `😎 ${inputName}`;
    }

    if (!studentName) return alert("🚨 Phải chọn người lên thớt chứ con!");
    if (!comment) return alert("🚨 Viết nội dung phốt hoặc khen vào đi!");

    submitBtn.disabled = true;
    submitBtn.innerText = "⚡ Đang bắn lên mây...";

    try {
        const finalComment = `[${displayName}] ${comment}`; // Gộp tên vào comment

        const { error } = await mySupabase
            .from("student_reviews")
            .insert([{ 
                student_name: studentName, 
                student_class: "8A1", 
                type: typeValue, 
                comment: finalComment 
            }]);

        if (error) throw error;

        alert(typeValue === 'khen' ? "🎉 Khen ngợi thành công!" : "🔥 Phốt đã nổ thành công!");
        studentSelect.value = "";
        reviewComment.value = "";
        senderNameInput.value = "";
        await fetchStudentReviews();
    } catch (err) {
        alert("🚨 Lỗi rồi: " + err.message);
        console.error(err);
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = "Đăng Tin Ngay";
    }
});

// Chạy luôn khi vào web
fetchStudentReviews();