const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors()); // Cho phép Frontend (index.html) gọi vào server này mà không bị lỗi bảo mật (CORS)
app.use(express.json());

const PORT = 3000;

// Tạo API endpoint đón nhận UID từ Frontend gửi lên
app.get('/api/check-real-uid', async (req, res) => {
    const playerUID = req.query.uid;

    if (!playerUID) {
        return res.status(400).json({ error: "Vui lòng cung cấp UID!" });
    }

    try {
        // Gửi một yêu cầu POST ngầm giả lập hành vi đăng nhập bằng UID lên máy chủ Garena
        const garenaResponse = await axios.post('https://shop.garena.sg/api/auth/player_id_login', {
            app_id: 100067, // Mã định danh (AppID) mặc định của tựa game Free Fire toàn cầu
            player_id: playerUID
        }, {
            headers: {
                'Content-Type': 'application/json',
                // Tạo một User-Agent giả lập trình duyệt máy tính thông thường để qua mặt Garena chống bot
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
        });

        // Nếu Garena xác thực ID đúng và trả về thông tin nhân vật
        if (garenaResponse.data && garenaResponse.data.nickname) {
            const realName = garenaResponse.data.nickname;
            
            // Trả tên nhân vật thật từ game Free Fire về lại cho trang Web của bạn
            return res.json({ name: realName });
        } else {
            return res.json({ error: "Không tìm thấy tài khoản Garena thật!" });
        }

    } catch (error) {
        console.error("Lỗi cào dữ liệu:", error.message);
        return res.status(500).json({ error: "Lỗi kết nối đến máy chủ Garena" });
    }
});

// Khởi chạy server ở cổng máy chủ 3000
app.listen(PORT, () => {
    console.log(`Server Backend đang chạy tại: http://localhost:${PORT}`);
});