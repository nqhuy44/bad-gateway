Dưới đây là đề xuất kiến trúc tổng thể (Architecture), luồng xử lý (Flow) và công nghệ (Tech Stack) dành cho phiên bản MVP trên Web của "Bad Gateway", đáp ứng đủ các tiêu chí dễ dàng mở rộng, render tại client và tối ưu hiệu suất.

1. Tech Stack (Công nghệ và Framework)
   Với yêu cầu chạy mượt trên Web nhưng phải dễ dàng mang lên Mobile App hoặc Desktop sau này mà không phải viết lại từ đầu, bạn nên cân nhắc 2 engine sau:

Lựa chọn 1: Unity 6 (Khuyến nghị cho định hướng Mobile/Desktop lâu dài)

Unity 6 đã có những nâng cấp vượt bậc cho nền tảng WebGL, hỗ trợ tốt trên cả trình duyệt di động và có các tính năng xử lý đồ họa hiện đại.

Đây là tiêu chuẩn công nghiệp với hệ sinh thái cực mạnh, hỗ trợ xuất chéo nền tảng (Cross-platform) hoàn hảo sang Android, iOS hoặc PC.

Lựa chọn 2: Godot 4.3+ (Khuyến nghị cho tính mượt mà, dung lượng nhẹ trên Web)

Godot cực kỳ nhẹ, khởi động nhanh và thân thiện với các dự án game độc lập.

Đặc biệt từ bản 4.3, Godot đã khắc phục được yêu cầu về SharedArrayBuffer khi xuất file Web, giúp game dễ dàng nhúng lên bất kỳ nền tảng web nào mà không bị lỗi tương thích. Engine này port sang Mobile hay PC cũng rất mượt mà.

2. Game Architecture (Kiến trúc hệ thống)
   Vì game tập trung vào mô phỏng các luồng request thời gian thực trên một lưới (grid-based), kiến trúc lý tưởng nhất là sự kết hợp giữa ECS (Entity Component System) và Tách biệt Logic - Render.

Mô hình ECS (Entity Component System):

Thay vì dùng Lập trình Hướng đối tượng (OOP) truyền thống dễ gây phình bộ nhớ, ECS phân tách cấu trúc game thành Thực thể (Entities), Dữ liệu (Components) và Xử lý logic (Systems).

Với việc mô phỏng hàng ngàn "hạt request" và các node máy chủ hoạt động liên tục, ECS mang lại hiệu năng cao nhờ tối ưu hóa bộ nhớ đệm của CPU (cache locality), giúp Web game chạy mượt mà ngay cả trên thiết bị yếu.

Decoupled Rendering (Tách rời Logic và Hình ảnh):

Toàn bộ tính toán mô phỏng (logic định tuyến, trừ tiền pay-as-you-go, kiểm tra sập server) sẽ chạy trong nền, hoàn toàn độc lập với việc vẽ đồ họa.

Hệ thống đồ họa (View) chỉ đóng vai trò lắng nghe trạng thái từ hệ thống Logic (Model) và dùng GPU của người chơi để vẽ hình ảnh. Việc này giúp giảm tải hoàn toàn cho server của bạn, vì server lúc này chỉ làm nhiệm vụ lưu trữ file game tĩnh.

3. Core Flow (Luồng xử lý chính trong game)
   Dưới đây là vòng lặp luồng xử lý cục bộ trên trình duyệt của người chơi:

Level Initialization: Trình duyệt tải dữ liệu cấp độ (kịch bản sự cố, ngân sách tối đa, các loại component như VM, Load Balancer, Firewall được phép dùng).

Player Input (Build Phase): Người chơi kéo thả các khối linh kiện lên bản đồ lưới Isometric (Grid). Hệ thống ghi nhận vị trí để tạo bản đồ mạng ảo.

Simulation & Economy Loop (Tick Rate định kỳ):

Traffic Generator: Bộ phát sinh tạo ra các luồng dữ liệu bình thường, luồng quá tải hoặc luồng tấn công ác ý (DDoS).

Routing Logic: Dữ liệu đi qua Load Balancer sẽ được chia nhánh, đi qua Firewall sẽ bị lọc.

Resource Management: Game liên tục đối chiếu khả năng chịu tải của các VM. Ngân sách tiền bị trừ theo thời gian thực dựa trên mô hình định giá của từng thiết bị đang bật.

Render Loop (Client-side):

Sử dụng một camera phép chiếu trực giao (Orthographic projection) để loại bỏ góc tụ 3D, tạo ra góc nhìn Isometric chuẩn mực, giúp người chơi dễ đo lường khoảng cách trên màn hình.

Đọc tọa độ từ Simulation Loop để xuất hình ảnh các hạt sáng (đại diện cho request) di chuyển dọc theo các đường link kết nối.

Fail State / Success State: Nếu một VM quá tải hoặc ngân sách cạn kiệt, hệ thống ngừng Simulation, gọi lệnh kích hoạt hiệu ứng sụp đổ dây chuyền và xuất màn hình lỗi "502 Bad Gateway".

4. Đồ họa Minimalist 3D Isometric trên Web
   Để đảm bảo hiệu năng trên trình duyệt web và giữ được nét riêng, hình ảnh cần được tối giản và trừu tượng hóa:

Hình dạng (Shape): Các component được thiết kế dưới dạng hình khối hình học nguyên bản (Cube, Cylinder). Ví dụ: Database là khối trụ xếp chồng, Load balancer là khối hộp với các mũi tên chẻ đôi.

Hệ thống phân biệt bằng màu sắc (Color Coding): Không cần chi tiết tả thực, chỉ cần dùng màu sắc để truyền tải thông tin. Xanh lá cho dữ liệu sạch, Đỏ cho dữ liệu độc hại/quá tải, Xanh dương cho truy vấn Database.

Hiệu ứng phát sáng (Neon/Glow) tối giản: Các khối thiết bị được thiết kế như những bảng mạch màu tối, điểm xuyết các đường vân phát sáng mờ khi có dữ liệu đi qua. Khi quá tải, các khối sẽ đổi sang màu đỏ rực và rung lắc thay vì cần mô phỏng hiệu ứng cháy nổ 3D phức tạp, vừa nhẹ máy vừa mang đậm phong cách IT.
