<div align="center">
  <h1>Sorting Algorithm Visualizer</h1>
  <p><strong>Mô phỏng hoạt động của một số giải thuật sắp xếp trên màn hình đồ họa</strong></p>
  <p>Đồ án cơ sở ngành · Khoa Công nghệ Thông tin · Trường Đại học Nha Trang</p>
  <p>
    <img alt="C#" src="https://img.shields.io/badge/C%23-512BD4?style=for-the-badge&amp;logo=dotnet&amp;logoColor=white" />
    <img alt=".NET 10" src="https://img.shields.io/badge/.NET-10-512BD4?style=for-the-badge&amp;logo=dotnet&amp;logoColor=white" />
    <img alt="ASP.NET Core Web API" src="https://img.shields.io/badge/ASP.NET%20Core-Web%20API-2563EB?style=for-the-badge" />
  </p>
  <p>
    <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&amp;logo=html5&amp;logoColor=white" />
    <img alt="CSS" src="https://img.shields.io/badge/CSS-1572B6?style=flat-square&amp;logo=css&amp;logoColor=white" />
    <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&amp;logo=javascript&amp;logoColor=black" />
    <img alt="6 thuật toán" src="https://img.shields.io/badge/Algorithms-6-0E7490?style=flat-square" />
    <img alt="Hoàn thành chức năng chính" src="https://img.shields.io/badge/Status-Core%20features%20complete-16A34A?style=flat-square" />
  </p>
  <p><em>Trực quan hóa từng phép so sánh, hoán đổi, dịch chuyển và trạng thái của thuật toán.</em></p>
</div>

---

## 1. Giới thiệu

**Sorting Algorithm Visualizer** là ứng dụng web hỗ trợ học tập môn Cấu trúc dữ liệu và Giải thuật. Thay vì chỉ xem kết quả sắp xếp, người dùng có thể quan sát từng bước xử lý của sáu thuật toán, theo dõi mã C# minh họa, biến trạng thái và thống kê thao tác trong quá trình mô phỏng.

Backend sử dụng **C# và ASP.NET Core Web API** để thực hiện thuật toán và ghi lại các trạng thái. Frontend sử dụng **HTML, CSS và JavaScript thuần** để xây dựng đồ họa, hoạt ảnh và bộ điều khiển. Hai thành phần được phục vụ bởi cùng ứng dụng ASP.NET Core; hệ thống không yêu cầu cơ sở dữ liệu hay framework JavaScript.

## 2. Giao diện chương trình

### Selection Sort — giao diện tối

![Mô phỏng Selection Sort trong giao diện tối](docs/images/selection-dark.png)

### Heap Sort — giao diện sáng

<details>
<summary>Xem giao diện mô phỏng cây Heap</summary>

![Mô phỏng Heap Sort với cây nhị phân trong giao diện sáng](docs/images/heap-light.png)

</details>

> Ảnh được chụp từ HTML, CSS và JavaScript của phiên bản hiện tại, chạy với phản hồi API giả lập để minh họa giao diện. Đây không phải ảnh kiểm thử tích hợp Backend C#.

## 3. Tính năng đã triển khai

| Nhóm tính năng | Mô tả |
| --- | --- |
| Lựa chọn thuật toán | Selection, Bubble, Insertion, Merge, Quick và Heap Sort. |
| Dữ liệu đầu vào | Nhập 1–10 số nguyên phân cách bằng dấu phẩy; hỗ trợ số âm, số 0 và giá trị trùng lặp. |
| Tạo dữ liệu ngẫu nhiên | Chọn số lượng phần tử, giá trị nhỏ nhất và lớn nhất. |
| Chiều sắp xếp | Tăng dần (ASC) hoặc giảm dần (DESC). |
| Điều khiển mô phỏng | Bắt đầu, tạm dừng, tiếp tục, bước trước, bước tiếp, đặt lại và tua thanh tiến trình. |
| Tốc độ | 0.25x, 0.5x, 1x, 1.5x, 2x, 3x và 4x. |
| Đồ họa | Biểu đồ cột, con trỏ, khung phạm vi, key, buffer và cây Heap tùy thuật toán. |
| Hỗ trợ học tập | Mã C# rút gọn có tô sáng dòng tương ứng, biến trạng thái, mô tả từng bước, nguyên lý, ưu và nhược điểm. |
| Thống kê | Số lần so sánh, hoán đổi, dịch chuyển/chèn/sao chép và tiến trình. |
| Hiệu ứng | Neon Glow, chuyển động theo thao tác và Completion Wave khi hoàn thành. |
| Giao diện | Dark Mode, Light Mode, bố cục responsive, lưu lựa chọn thuật toán và giao diện bằng localStorage. |
| Xử lý lỗi | Kiểm tra dữ liệu hai phía; hủy yêu cầu fetch cũ và bỏ qua phản hồi lỗi thời. |

### Quy ước màu sắc

| Trạng thái | Màu chủ đạo (Dark Mode) |
| --- | --- |
| Chưa xử lý | Tím |
| So sánh | Cyan |
| Hoán đổi | Hồng |
| Được chọn / Pivot | Vàng |
| Dịch chuyển | Cyan, có viền đánh dấu ở bước `move` |
| Đã hoàn thành | Xanh lá |

Màu sắc được điều chỉnh theo Light Mode; key, buffer, đường nối Heap và khung xử lý có thêm hiệu ứng riêng.

## 4. Các thuật toán sắp xếp

| Thuật toán | Tốt nhất | Trung bình | Xấu nhất | Bộ nhớ phụ | Ổn định |
| --- | --- | --- | --- | --- | --- |
| Selection Sort | O(n²) | O(n²) | O(n²) | O(1) | Không |
| Bubble Sort | O(n) | O(n²) | O(n²) | O(1) | Có |
| Insertion Sort | O(n) | O(n²) | O(n²) | O(1) | Có |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) | O(n) | Có |
| Quick Sort | O(n log n) | O(n log n) | O(n²) | O(log n) TB; O(n) xấu nhất | Không |
| Heap Sort | O(n)* | O(n log n) | O(n log n) | O(1) | Không |

- Bubble Sort dừng sớm khi một lượt duyệt không có hoán đổi.
- Quick Sort dùng phân hoạch Lomuto với pivot ở cuối đoạn; phân hoạch mất cân bằng có thể dẫn đến O(n²).
- *Heap Sort:* bản Heapify dùng vòng lặp và dừng sớm khi các giá trị bằng nhau, nên với mảng toàn giá trị bằng nhau có thể đạt O(n). Với các khóa phân biệt, trường hợp tốt nhất thường được trình bày là O(n log n).
- Bảng trên mô tả **thuật toán cốt lõi**, không tính việc sao chép mảng đầu vào, ghi/lưu `SortStep`, `SortedIndices`, buffer và dữ liệu đồ họa. Nếu có S bước, riêng việc lưu ảnh chụp toàn mảng cho từng bước có chi phí O(S × n) bộ nhớ và thời gian sao chép.

<details>
<summary><strong>Chi tiết mô phỏng từng thuật toán</strong></summary>

| Thuật toán | Nội dung mô phỏng |
| --- | --- |
| Selection | Duyệt ứng viên nhỏ nhất/lớn nhất, con trỏ `i`, `j`, `sel`, hoán đổi và cố định vị trí. |
| Bubble | So sánh cặp kề nhau `j`, `j+1`, hoán đổi và thu hẹp phạm vi chưa sắp xếp. |
| Insertion | Lấy `key` khỏi mảng, biểu diễn ô trống, dịch chuyển phần tử và chèn key. |
| Merge | Chia đoạn, hai con trỏ `i`, `j`, đưa phần tử xuống buffer và sao chép về mảng chính với con trỏ `k`. |
| Quick | Chọn pivot, phân hoạch, cập nhật `i`, `j` và đánh dấu phạm vi. |
| Heap | Max Heap khi tăng dần, Min Heap khi giảm dần; hiển thị cây nhị phân, `root`, `L`, `R`, `sel`, đường nối và Rise/Sink. |

</details>

## 5. Kiến trúc hệ thống

```mermaid
flowchart TD
    U[Người dùng] --> F[Frontend: main.js và utils.js]
    F --> A[api.js - POST /api/sort]
    A --> C[SortController.cs]
    C --> S[6 Sorting Services bằng C#]
    S --> R[SortResponse - JSON chứa các SortStep và thống kê]
    R --> F
    F --> P[Player - điều khiển tiến trình]
    P --> V[Visualizer - quản lý và hiển thị frame]
    V --> M[6 module đồ họa]
    M --> D[Biểu đồ, con trỏ, cây Heap và hoạt ảnh]
```

**Luồng xử lý:** Người dùng chọn thuật toán, chiều sắp xếp và nhập dữ liệu. Khi nhấn Áp dụng dữ liệu, Frontend kiểm tra đầu vào rồi gửi một yêu cầu HTTP POST. Backend chạy thuật toán, ghi từng trạng thái và trả về toàn bộ kết quả JSON. Frontend xây dựng các frame và thống kê tích lũy. Player điều phối việc hiển thị, tua và chạy lại từ dữ liệu đã nhận mà không gọi API ở từng bước.

### Tổ chức các module Visualizer

| File | Trách nhiệm |
| --- | --- |
| `visualizer.js` | Quản lý trạng thái, nạp dữ liệu, điều phối hiển thị và tốc độ. |
| `frames.js` | Xây dựng frame và duy trì ID phần tử qua các bước, kể cả giá trị trùng nhau. |
| `bars.js` | Tạo, định vị, định kích thước, tô màu cột và hiển thị ô trống. |
| `heap.js` | Tạo, cập nhật cây Heap, đường nối, con trỏ và chuyển động nút. |
| `pointers.js` | Hiển thị con trỏ, xử lý trùng vị trí và khung phạm vi. |
| `transfers.js` | Animation lấy/chèn key, đưa phần tử vào buffer và sao chép ngược lại. |
| `effects.js` | Quản lý Completion Wave, hủy hiệu ứng và đồng bộ tốc độ. |

### Tối ưu và bảo trì

- **Thống kê tích lũy:** tính trước O(S) thời gian và O(S) bộ nhớ; truy xuất thống kê ở mỗi bước O(1), với S là số bước do API trả về.
- **AbortController + requestVersion:** hủy fetch cũ khi thay đổi dữ liệu hoặc thuật toán, đồng thời ngăn phản hồi cũ ghi đè trạng thái mới. Không bảo đảm tiến trình C# phía máy chủ dừng ngay lập tức.
- **ID phần tử cố định:** giữ nhận dạng cột và nút khi hoán đổi; dùng ID tạm khi sao chép trong Merge Sort.
- **Module hóa:** phân chia trách nhiệm, thuận tiện bảo trì và kiểm thử riêng.
- **Reduced Motion:** hạn chế hoạt ảnh theo thiết lập `prefers-reduced-motion` của người dùng.

## 6. Cấu trúc thư mục

```text
DoAnCoSoNganh/
├── .gitignore
├── README.md
├── docs/
│   └── images/                 # Ảnh minh họa đi kèm README
│       ├── selection-dark.png
│       └── heap-light.png
└── SortingVisualizer/
    ├── SortingVisualizer.slnx
    └── SortingVisualizer/
        ├── Controllers/
        │   └── SortController.cs
        ├── Models/
        │   ├── SortRequest.cs
        │   ├── SortResponse.cs
        │   └── SortStep.cs
        ├── Services/
        │   ├── SelectionSort.cs
        │   ├── BubbleSort.cs
        │   ├── InsertionSort.cs
        │   ├── MergeSort.cs
        │   ├── QuickSort.cs
        │   └── HeapSort.cs
        ├── Properties/
        │   └── launchSettings.json
        ├── wwwroot/
        │   ├── index.html
        │   ├── favicon.svg
        │   ├── css/
        │   │   └── style.css
        │   └── js/
        │       ├── algorithms.js
        │       ├── api.js
        │       ├── main.js
        │       ├── player.js
        │       ├── utils.js
        │       ├── visualizer.js
        │       └── visualization/
        │           ├── frames.js
        │           ├── bars.js
        │           ├── heap.js
        │           ├── pointers.js
        │           ├── transfers.js
        │           └── effects.js
        ├── Program.cs
        ├── appsettings.json
        ├── appsettings.Development.json
        ├── SortingVisualizer.csproj
        └── SortingVisualizer.http
```

Các thư mục `.vs`, `bin`, `obj` và cấu hình cá nhân `.csproj.user` không thuộc mã nguồn cần lưu trên Git.

## 7. Công nghệ sử dụng

| Công nghệ | Vai trò |
| --- | --- |
| C# / .NET 10 (`net10.0`) | Cài đặt sáu thuật toán, mô hình dữ liệu và xử lý Backend. |
| ASP.NET Core Web API | Định tuyến, kiểm tra yêu cầu, trả JSON và phục vụ file tĩnh. |
| OpenAPI | Mô tả API trong môi trường Development; package `Microsoft.AspNetCore.OpenApi`. |
| HTML5 / CSS | Cấu trúc giao diện, Grid, Flexbox, responsive, biến CSS và hiệu ứng. |
| JavaScript ES Modules | Điều khiển giao diện, Fetch API, quản lý frame và hoạt ảnh. |
| SVG / Web Animations API | Vẽ cây Heap, tạo hoạt ảnh di chuyển và Completion Wave. |
| Visual Studio | Phát triển, biên dịch, gỡ lỗi và chạy các request `.http`. |
| Git / GitHub / GitHub Desktop | Quản lý phiên bản và chia sẻ mã nguồn. |

## 8. Cài đặt và chạy dự án

### Yêu cầu

- .NET 10 SDK.
- Visual Studio hỗ trợ .NET 10, cài workload **ASP.NET and web development** (nếu chạy bằng IDE).
- Trình duyệt hiện đại hỗ trợ ES Modules, CSS `color-mix()` và Web Animations API, chẳng hạn Chrome hoặc Edge phiên bản mới.
- Không cần cài Node.js, npm hoặc hệ quản trị cơ sở dữ liệu để chạy ứng dụng.

### Cách 1 — Visual Studio

1. Clone repository hoặc tải ZIP từ GitHub và giải nén.
2. Mở `SortingVisualizer/SortingVisualizer.slnx` bằng Visual Studio.
3. Khôi phục NuGet nếu cần, chọn **Build → Build Solution**.
4. Chọn launch profile **https**, chạy bằng `F5` hoặc `Ctrl + F5`.
5. Truy cập `https://localhost:7155/` nếu trình duyệt không tự mở.

### Cách 2 — .NET CLI

```bash
git clone https://github.com/plcongg270906/DoAnCoSoNganh.git
cd DoAnCoSoNganh/SortingVisualizer/SortingVisualizer

dotnet restore
dotnet build
dotnet dev-certs https --trust
dotnet run --launch-profile https
```

Mở `https://localhost:7155/`. Profile HTTPS hiện tại cũng khai báo HTTP tại `http://localhost:5007`, được cấu hình chuyển hướng sang HTTPS. Nếu cổng bị thay đổi, dùng địa chỉ `Now listening on` trong Terminal. Không mở trực tiếp `index.html` bằng `file://` vì Frontend cần gọi API cùng nguồn.

### Hướng dẫn sử dụng

1. Chọn thuật toán và chiều sắp xếp.
2. Nhập dãy số (ví dụ `5, 2, 4, 1, 3`) hoặc tạo dãy ngẫu nhiên.
3. Nhấn **Áp dụng dữ liệu** để chuẩn bị các bước mô phỏng.
4. Nhấn **Bắt đầu**, sử dụng các nút điều khiển hoặc kéo thanh tiến trình để quan sát từng bước.
5. Theo dõi vùng mã C# rút gọn, trạng thái biến, mô tả và thống kê thao tác.

## 9. Web API

**Endpoint:** `POST /api/sort`  
**Content-Type:** `application/json`  
**Địa chỉ HTTPS mặc định:** `https://localhost:7155/api/sort`

### Request

```json
{
  "algorithm": "selection",
  "values": [2, 1],
  "order": "asc"
}
```

| Trường | Kiểu | Quy tắc |
| --- | --- | --- |
| `algorithm` | string | `selection`, `bubble`, `insertion`, `merge`, `quick`, `heap`. |
| `values` | int[] | Không được null; tối đa 10 phần tử kiểu Int32, từ -2147483648 đến 2147483647. API chấp nhận `[]`; giao diện yêu cầu tối thiểu một phần tử. |
| `order` | string | `asc` hoặc `desc`, mặc định `asc` nếu không truyền. |

### Response

HTTP `200 OK` trả về đối tượng `SortResponse` gồm:

| Trường | Ý nghĩa |
| --- | --- |
| `algorithm`, `order` | Thuật toán và chiều sắp xếp. |
| `original` | Mảng đầu vào. |
| `sorted` | Mảng đã sắp xếp. |
| `steps` | Danh sách các đối tượng `SortStep`. |
| `statistics` | Tổng số lần `comparisons`, `swaps`, `moves`. |

Với request ví dụ trên, kết quả là `sorted = [1, 2]`, `statistics = { "comparisons": 1, "swaps": 1, "moves": 0 }`.

Một bước `compare` của Selection Sort trong ví dụ có cấu trúc như sau:

```json
{
  "type": "compare",
  "array": [2, 1],
  "indices": [0, 1],
  "sortedIndices": [],
  "description": "So sánh 2 và 1",
  "keyValue": null,
  "holeIndex": null,
  "mergeRange": [],
  "mergeBuffer": null,
  "pivotIndex": null,
  "partitionRange": [],
  "heapSize": null,
  "pointers": { "i": 0, "j": 1, "selectedIndex": 0 }
}
```

Các trường phụ thuộc thuật toán: `keyValue` và `holeIndex` cho Insertion; `mergeRange` và `mergeBuffer` cho Merge; `pivotIndex` và `partitionRange` cho Quick; `heapSize` cho Heap. `pointers` lưu tên và vị trí con trỏ.

**Quy ước thống kê:** `comparisons` đếm `compare`; `swaps` đếm `swap`; `moves` đếm `move`, `insert` và `copy`, không tính hoán đổi. Frontend bổ sung frame `initial` ở tiến trình 0; frame này không phải một bước do Backend trả về.

**Xử lý lỗi:** API trả `400 Bad Request` với yêu cầu sai; ví dụ mảng null, thuật toán không hỗ trợ, chiều không hợp lệ, quá 10 phần tử hoặc sai kiểu dữ liệu. Frontend hiển thị thông báo phù hợp và không báo lỗi kết nối cho yêu cầu chủ động hủy.

Trong môi trường Development, tài liệu OpenAPI mặc định được cung cấp tại `/openapi/v1.json`.

## 10. Kiểm thử

File [`SortingVisualizer.http`](SortingVisualizer/SortingVisualizer/SortingVisualizer.http) cung cấp **59 request kiểm thử** với kết quả mong đợi được ghi trong comment.

| Nhóm | Số lượng | Kết quả mong đợi |
| --- | ---: | --- |
| Selection Sort | 9 | HTTP 200 và mảng đúng thứ tự |
| Bubble Sort | 9 | HTTP 200 và mảng đúng thứ tự |
| Insertion Sort | 9 | HTTP 200 và mảng đúng thứ tự |
| Merge Sort | 9 | HTTP 200 và mảng đúng thứ tự |
| Quick Sort | 9 | HTTP 200 và mảng đúng thứ tự |
| Heap Sort | 9 | HTTP 200 và mảng đúng thứ tự |
| Dữ liệu không hợp lệ | 5 | HTTP 400 |
| **Tổng cộng** | **59** | **54 request hợp lệ, 5 request lỗi dự kiến** |

Các trường hợp bao gồm mảng chẵn/lẻ, tăng/giảm, mảng rỗng, một phần tử, số trùng, số âm và số 0, mảng đã có thứ tự, các giá trị bằng nhau, null, thuật toán/chiều không hợp lệ, 11 phần tử và sai kiểu dữ liệu.

Để chạy: khởi động profile HTTPS, mở file `.http` trong Visual Studio, kiểm tra `@SortingVisualizer_HostAddress = https://localhost:7155` và chọn **Send Request** tại từng trường hợp. Đối chiếu mã HTTP, `sorted`, `steps` và `statistics` với kết quả mong đợi. Đây là bộ request kiểm thử thủ công, không phải một bộ unit test tự động.

### Kiểm thử giao diện đề xuất trước khi nộp

- Chạy cả sáu thuật toán ở hai chiều, với số âm, giá trị trùng và số nguyên biên.
- Kiểm tra nhập dữ liệu, tạo ngẫu nhiên, bước trước/sau, thanh tiến trình, đặt lại và tốc độ.
- Kiểm tra key, buffer, pivot, con trỏ, cây Heap, Neon Glow và Completion Wave.
- Kiểm tra Light/Dark Mode, kích thước cửa sổ và lỗi API khi mất kết nối hoặc hủy yêu cầu.

## 11. Tài liệu tham khảo

- [MIT OpenCourseWare — Introduction to Algorithms (6.006)](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/pages/lecture-notes/)
- [Princeton — Algorithms, 4th Edition](https://algs4.cs.princeton.edu/home/)
- [Microsoft Learn — C#](https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp)
- [Microsoft Learn — ASP.NET Core Web API](https://learn.microsoft.com/en-us/aspnet/core/web-api/)
- [Microsoft Learn — Static files in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/static-files)
- [MDN Web Docs — Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN Web Docs — AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- [MDN Web Docs — Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API)

## 12. Thông tin đồ án

| Thông tin | Chi tiết |
| --- | --- |
| Đề tài | Mô phỏng hoạt động của một số giải thuật sắp xếp trên màn hình đồ họa |
| Sinh viên thực hiện | **Phan Lập Công** |
| MSSV | 66130353 |
| Lớp | 66.CNPM |
| Giảng viên hướng dẫn | TS. Nguyễn Đình Hưng |
| Đơn vị | Khoa Công nghệ Thông tin – Trường Đại học Nha Trang |
| Năm thực hiện | 2026 |

---

<div align="center">
  <p><strong>SORTING VISUALIZER · NHA TRANG UNIVERSITY</strong></p>
  <p><em>Đồ án cơ sở ngành — Trực quan hóa thuật toán, hiểu rõ từng bước xử lý.</em></p>
</div>
