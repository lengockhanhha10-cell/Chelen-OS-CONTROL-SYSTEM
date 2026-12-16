CHELEN OS 3.0 — Operating Systems Simulation

CHẠY TRÊN macOS
Giải nén Chelen_OS_3.0_FINAL.zip trong Downloads. Mở Terminal và chạy

cd ~/Downloads/Chelen_OS_3.0_FINAL
python3 run.py

Cần Python 3.9+ và trình duyệt hiện đại hỗ trợ H.264/AAC, khuyến nghị Chrome.
Không cần npm hay thư viện Python bổ sung. Nếu trình duyệt không tự mở, truy cập
http://localhost:8092 trong lúc Terminal vẫn chạy. Dừng bằng Ctrl+C.
Nếu cổng 8092 đang bận, hãy dừng phiên Chelen OS cũ trước khi chạy lại.

TRÌNH DIỄN
1. Chọn Cherry. Settings → File Management → sửa Chelen Project.txt → Save.
   Kiểm tra Access Denied. Nhấn avatar trên Desktop để đổi tài khoản.
2. Chọn Halen → Settings → Security → Cherry → Grant Edit Permission.
   Chuyển về Cherry, lưu lại rồi thử Rename và Move. Tải lại và kiểm tra.
   Vivian và Tia vẫn chỉ đọc. Halen có thể chọn đúng tệp và thu hồi quyền.
   Chỉ dữ liệu đã lưu được giữ khi chuyển tài khoản. Quyền theo ID tệp.
   Danh tính mô phỏng, không mật khẩu. Dữ liệu localStorage giới hạn trong
   cùng trình duyệt, hồ sơ và địa chỉ localhost. Không lưu thông tin nhạy cảm.
3. Mở Jisoo Music, phát nhạc, thu nhỏ. Mở Cinema, chọn phim, dùng điều khiển
   video để tắt tiếng, tua hoặc toàn màn hình. Hai ứng dụng dùng hai đầu phát.
   Now Playing dùng chung đầu phát của Jisoo Music. Nhấn tên ứng dụng ở đáy
   màn hình để mở lại. Kéo thanh tiêu đề để di chuyển, kéo góc phải dưới để
   đổi kích thước. Settings và Task Manager mở lại từ thanh trên.
4. Memory Management mô phỏng 4096 MB. Jisoo Music dùng 128 MB, Cinema dùng
   256 MB. App storage tính kích thước music.js, tracks.js và 8 bìa dự phòng,
   không gồm mã giao diện chung, bộ nhớ đệm và nhạc trực tuyến.
   Device Management cần quyền và thiết bị đầu ra do trình duyệt cung cấp.
   Khi không chọn được, máy chủ đọc hàng đợi bằng lpstat -o trên macOS.
5. Scheduling theo dõi ứng dụng đang mở, mỗi lượt 2 giây. Ba tab khác dùng
   mô hình độc lập. Chọn Start Simulation. Trong Deadlock chờ vòng đỏ rồi
   Resolve Deadlock. Convention cấp Audio Device trước File Lock. Starvation
   cảnh báo sau 10 giây minh họa. Enable Aging tăng ưu tiên sau mỗi 2 giây,
   dừng tại lượt Cinema nhận CPU. Đổi tab, thu nhỏ hoặc đóng để dừng mô phỏng.

NGUỒN VÀ GIẤY PHÉP
Tám bản nghe thử 30 giây và bìa album chính thức được tải trực tuyến từ Apple
qua các liên kết trong tracks.js. Tên bài trong Now Playing có liên kết Apple Music
bên dưới. Không phân phối tệp nhạc. Tình trạng nguồn tùy khu vực và kết nối.
Bìa SVG dự phòng được thiết kế riêng. Top 5 là danh sách tuyển chọn.
Dự báo Hà Nội từ https://open-meteo.com/ (CC BY 4.0), cần Internet.
Hình nền https://images.unsplash.com/photo-1519681393784-d120267933ba
https://unsplash.com/license
Manrope và Lucide có giấy phép kèm theo trong OFL.txt và Lucide.txt.

Ảnh chân dung tĩnh từ Wikimedia Commons, hiển thị trong khung tròn bằng CSS.
Halen — Lisa · 티비텐 (TV10) · CC BY 3.0
https://commons.wikimedia.org/wiki/File:20240314_Lisa_Manoban_07.jpg
Cherry — Jisoo · Off the Page (https://offthepage.tistory.com) · CC BY 4.0
https://commons.wikimedia.org/wiki/File:210928_Jisoo.jpg
Vivian — Rosé · TV10 · CC BY 3.0
https://commons.wikimedia.org/wiki/File:Blackpink_Ros%C3%A9_Rimowa_1.jpg
Tia — Jennie · 티비텐 (TV10) · CC BY 4.0
https://commons.wikimedia.org/wiki/File:20260526_Jennie_Kim_04.jpg
Tên người dùng giả lập. Ảnh minh họa không hàm ý nghệ sĩ tài trợ sản phẩm.

Phim và ảnh xem trước trích từ phim được đóng gói ngoại tuyến.
Big Buck Bunny © 2008 Blender Foundation · CC BY 3.0 · peach.blender.org
https://archive.org/download/BigBuckBunny/big_buck_bunny_720p_h264.mov
Sintel © 2010 Blender Foundation / Netherlands Film Fund · CC BY 3.0
https://durian.blender.org/ · https://archive.org/download/Sintel/sintel-2048-stereo.mp4
Hai phim trên được chuyển mã H.264/AAC, chiều rộng 960 px.
Spring © 2019 Blender Foundation | Blender Animation Studio · CC BY 4.0
https://studio.blender.org/films/spring/ · https://archive.org/details/spring_blenderopenmovie
CC BY 3.0 https://creativecommons.org/licenses/by/3.0/
CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
