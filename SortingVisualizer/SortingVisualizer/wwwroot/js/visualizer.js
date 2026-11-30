import {
    stopCompletionWave,
    renderCompletionWave,
    setCompletionSpeed
} from "./visualization/effects.js";
import {
    stopCopyFlight,
    animateCopy,
    animateMove,
    animateKeyTransfer
} from "./visualization/transfers.js";
import { createBars, getBarClass, renderBars } from "./visualization/bars.js";
import { buildFrames } from "./visualization/frames.js";
import { renderHeap } from "./visualization/heap.js";
import {
    getMaxPointerLanes,
    renderPointers,
    renderRange
} from "./visualization/pointers.js";

// ==================== KHỞI TẠO VISUALIZER ====================

export class Visualizer {

    constructor() {

        // Lấy các thành phần HTML
        this.area = document.getElementById("visualization-area");
        this.bars = document.getElementById("bars-container");
        this.indices = document.getElementById("indices-container");

        this.auxiliary = document.getElementById("auxiliary-area");

        this.keyContainer = document.getElementById("key-container");
        this.keyValue = document.getElementById("key-value");

        this.bufferContainer = document.getElementById("buffer-container");
        this.bufferValues = document.getElementById("buffer-values");

        this.heapContainer = document.getElementById("heap-container");
        this.heapTree = document.getElementById("heap-tree");

        // Lưu các nút và cấu trúc cố định của cây Heap
        this.heapView = null;

        // Dữ liệu mô phỏng
        this.algorithm = "";
        this.original = [];
        this.frames = [];

        // Danh sách các cột được giữ cố định
        this.nodes = [];

        // Cột biểu diễn ô trống của Insertion Sort
        this.hole = null;

        // Quản lý animation sao chép từ buffer
        this.copyFlight = null;

        // Frame gần nhất được yêu cầu hiển thị
        this.lastFrameIndex = null;

        // Tốc độ mô phỏng hiện tại
        this.speed = 1;

        // Danh sách các con trỏ thuật toán
        this.pointerNodes = new Map();

        // Tạo vùng chứa con trỏ
        this.pointerLayer = document.createElement("div");

        this.pointerLayer.className = "pointer-layer";

        this.pointerLayer.hidden = true;

        this.pointerLayer.setAttribute("aria-hidden", "true");

        // Thêm vùng con trỏ vào khu vực mô phỏng
        this.area.append(this.pointerLayer);


        // ==================== KHUNG PHẠM VI ====================

        // Tạo vùng chứa khung
        this.rangeLayer = document.createElement("div");

        this.rangeLayer.className = "range-layer";

        this.rangeLayer.setAttribute("aria-hidden", "true");


        // Tạo khung nét đứt
        this.rangeBox = document.createElement("div");

        this.rangeBox.className = "active-range";


        // Tạo đường phân chia hai nửa
        this.rangeDivider = document.createElement("div");

        this.rangeDivider.className = "range-divider";

        this.rangeDivider.hidden = true;


        // Thêm đường phân chia vào trong khung
        this.rangeBox.append(this.rangeDivider);

        // Thêm khung vào vùng chứa
        this.rangeLayer.append(this.rangeBox);

        // Đặt vùng chứa khung phía sau các cột
        this.area.prepend(this.rangeLayer);

        // Vị trí trục số 0
        this.zeroPosition = 50;

        // Phạm vi giá trị
        this.min = 0;
        this.max = 0;
        this.span = 1;

        // Quản lý animation khi sắp xếp hoàn thành
        this.completionAnimations = [];

        this.completionFrame = null;
    }


    // ==================== XÓA MÔ PHỎNG CŨ ====================

    clear() {
        // Hủy animation hoàn thành
        stopCompletionWave(this);

        // Hủy animation sao chép đang chạy
        stopCopyFlight(this);

        // Đặt lại vị trí frame
        this.lastFrameIndex = null;

        this.algorithm = "";
        this.original = [];
        this.frames = [];
        this.nodes = [];
        this.hole = null;

        // Xóa toàn bộ con trỏ cũ
        this.pointerNodes.clear();

        this.pointerLayer.replaceChildren();

        this.pointerLayer.hidden = true;

        // Khôi phục kích thước vùng mô phỏng
        this.area.classList.remove("has-pointers");

        // Đặt lại khoảng trống phía trên
        this.area.style.removeProperty(
            "--pointer-top-extra"
        );

        // Đặt lại chiều rộng con trỏ
        this.pointerLayer.style.removeProperty(
            "--pointer-slot-width"
        );

        // Ẩn khung phạm vi cũ
        this.rangeBox.style.transition = "none";

        this.rangeBox.classList.remove("visible");

        this.rangeDivider.hidden = true;

        // Đặt lại vị trí và kích thước khung
        this.rangeBox.style.left = "0%";

        this.rangeBox.style.width = "0%";

        this.bars.replaceChildren();
        this.indices.replaceChildren();

        this.keyValue.textContent = "";
        this.bufferValues.replaceChildren();
        this.heapTree.replaceChildren();
        this.heapView = null;

        this.heapTree.style.minWidth = "";

        this.auxiliary.hidden = true;
        this.keyContainer.hidden = true;
        this.bufferContainer.hidden = true;
        this.heapContainer.hidden = true;

        this.area.style.setProperty(
            "--zero-position", "100%"
        );
    }


    // ==================== NHẬN DỮ LIỆU TỪ API ====================

    load(result) {

        // Xóa dữ liệu trước đó
        this.clear();

        this.algorithm = result.algorithm;

        this.original = [...result.original];

        // Tính phạm vi giá trị để vẽ biểu đồ
        this.min = Math.min(0, ...this.original);
        this.max = Math.max(0, ...this.original);

        this.span = this.max - this.min || 1;

        // Chừa khoảng trống phía trên và dưới
        this.zeroPosition = this.max === this.min
            ? 50
            : 8 + (this.max / this.span) * 84;

        this.area.style.setProperty(
            "--zero-position",
            `${this.zeroPosition}%`
        );

        // Chuẩn bị các trạng thái mô phỏng
        this.frames = buildFrames(result);

        // Kiểm tra có bước nào sử dụng con trỏ không
        const hasPointers = result.steps.some(step => {

            return Object.keys(
                step.pointers ?? {}
            ).length > 0;
        });

        // Dành không gian cho con trỏ nếu cần
        this.area.classList.toggle(
            "has-pointers",
            hasPointers
        );

        this.pointerLayer.hidden = !hasPointers;

        // Dành không gian phía trên cho con trỏ trùng
        if (hasPointers) {

            const lanes = getMaxPointerLanes(this, result.steps
            );

            // Một con trỏ nằm dưới,
            // các con trỏ còn lại nằm trên
            const extra = (lanes - 1) * 31;

            this.area.style.setProperty(
                "--pointer-top-extra",
                `${extra}px`
            );

            this.pointerLayer.style.setProperty(
                "--pointer-slot-width",
                `${100 / this.original.length}%`
            );
        }

        // Tạo các cột duy nhất một lần
        createBars(this);

        // Hiển thị trạng thái ban đầu
        return this.render(0, false);
    }


    // Cung cấp trạng thái màu dùng chung cho module cây Heap.
    getBarClass(step, index) {
        return getBarClass(this, step, index);
    }


    // ==================== HIỂN THỊ TỪNG FRAME ====================

    renderFrame(frameIndex, animate = true) {

        if (!Number.isInteger(frameIndex) ||
            frameIndex < 0 ||
            frameIndex >= this.frames.length) {

            return null;
        }

        const frame = this.frames[frameIndex];

        const step = frame.step;

        // Khôi phục trạng thái hiển thị của ô giữ key
        this.keyValue.classList.remove(
            "key-flight-placeholder"
        );

        // Cập nhật các cột và ô trống của mảng chính
        renderBars(this, step, frame, animate);

        // Hiển thị thành phần riêng của thuật toán
        this.renderAuxiliary(step, frame, animate);

        // Hiển thị các con trỏ thuật toán
        renderPointers(this, step, animate);

        // Hiển thị khung phạm vi xử lý
        renderRange(this, step, animate);

        // Animation khi hoàn thành sắp xếp
        renderCompletionWave(this, frame, animate);

        return step;
    }


    // ==================== THÀNH PHẦN MÔ PHỎNG RIÊNG ====================

    renderAuxiliary(step, frame = null, animate = true) {

        const showKey =
            this.algorithm === "insertion" &&
            step.keyValue != null;

        const showBuffer =
            this.algorithm === "merge" &&
            step.mergeRange?.length === 3;

        const showHeap =
            this.algorithm === "heap" &&
            this.original.length > 0;


        this.auxiliary.hidden =
            !(showKey || showBuffer || showHeap);

        this.keyContainer.hidden = !showKey;

        this.bufferContainer.hidden = !showBuffer;

        this.heapContainer.hidden = !showHeap;

        // Hiển thị key
        if (showKey) {

            this.keyValue.textContent =
                String(step.keyValue);
        }

        // Hiển thị mảng phụ
        if (showBuffer) {

            // Chỉ số phần tử nguồn trong buffer
            const sourceIndex = step.type === "copy"
                ? step.indices[0] - step.mergeRange[0]
                : -1;

            this.renderBuffer(
                step.mergeBuffer ?? [],
                sourceIndex
            );
        }

        // Hiển thị cây Heap trong suốt quá trình mô phỏng
        if (showHeap && frame) {

            renderHeap(this, step, frame, animate);
        }
    }

    // ==================== MẢNG PHỤ MERGE SORT ====================

    renderBuffer(values, sourceIndex = -1) {

        this.bufferValues.replaceChildren();

        if (values.length === 0) {

            const text = document.createElement("span");

            text.textContent = "Mảng phụ đang rỗng";

            this.bufferValues.append(text);

            return;
        }


        // Duyệt từng phần tử trong buffer
        for (const [index, value] of values.entries()) {

            const item = document.createElement("div");

            item.className = "buffer-item";

            item.textContent = String(value);

            item.title = `buffer[${index}] = ${value}`;


            // Đánh dấu phần tử đang được sao chép
            if (index === sourceIndex) {

                item.classList.add("copy-source");
            }


            this.bufferValues.append(item);
        }
    }

    // ==================== ĐIỀU PHỐI HIỂN THỊ FRAME ====================

    render(frameIndex, animate = true) {

        // Kiểm tra frame hợp lệ
        if (!Number.isInteger(frameIndex) ||
            frameIndex < 0 ||
            frameIndex >= this.frames.length) {

            return null;
        }

        const step = this.frames[frameIndex].step;

        // Tôn trọng thiết lập giảm chuyển động của người dùng
        if (window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches) {

            animate = false;
        }

        // Không khởi động lại animation khi
        // người dùng tạm dừng hoặc tiếp tục
        // tại cùng một frame
        if (this.copyFlight &&
            this.copyFlight.index === frameIndex &&
            animate) {

            return step;
        }


        // Hoàn thành animation cũ nếu người dùng
        // chuyển bước trước khi animation kết thúc
        stopCopyFlight(this, true);


        // Kiểm tra có đang tiến đúng một bước không
        const forward =
            this.lastFrameIndex !== null &&
            frameIndex === this.lastFrameIndex + 1;

        this.lastFrameIndex = frameIndex;


        // Tạo animation hai chiều cho Merge Sort
        if (this.algorithm === "merge" &&
            animate &&
            forward) {

            // Từ mảng chính xuống buffer
            if (step.type === "move") {

                const started =
                    animateMove(this, frameIndex);

                if (started) {

                    return step;
                }
            }

            // Từ buffer về mảng chính
            if (step.type === "copy") {

                const started =
                    animateCopy(this, frameIndex);

                if (started) {

                    return step;
                }
            }
        }

        // Animation lấy và chèn key của Insertion Sort
        if (this.algorithm === "insertion" &&
            animate &&
            forward &&
            (step.type === "select" ||
                step.type === "insert")) {

            const started =
                animateKeyTransfer(this, frameIndex);

            if (started) {

                return step;
            }
        }

        // Các bước thông thường hiển thị ngay
        return this.renderFrame(
            frameIndex,
            animate
        );
    }


    // ==================== ĐIỀU CHỈNH TỐC ĐỘ ====================

    setSpeed(speed) {

        if (!Number.isFinite(speed) || speed <= 0) {

            return;
        }

        // Lưu tốc độ hiện tại
        this.speed = speed;


        // Tốc độ chuyển động của các cột,
        // con trỏ và khung phạm vi
        this.area.style.setProperty(
            "--duration",
            `${520 / speed}ms`
        );


        // Điều chỉnh tốc độ phần tử đang sao chép
        if (this.copyFlight) {

            this.copyFlight.animation
                .updatePlaybackRate(speed);
        }

        // Đồng bộ tốc độ của cây Heap với mảng chính
        this.heapTree.style.setProperty(
            "--heap-duration",
            `${520 / speed}ms`
        );

        // Điều chỉnh tốc độ Completion Wave
        setCompletionSpeed(this, speed);
    }
}
