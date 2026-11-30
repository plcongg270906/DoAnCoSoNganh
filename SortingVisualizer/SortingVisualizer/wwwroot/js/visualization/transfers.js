import { renderPointers, renderRange } from "./pointers.js";

// Quản lý animation di chuyển Key và Buffer.
// Trạng thái animation được chia sẻ với Visualizer qua tham số view.

// ==================== HỦY ANIMATION SAO CHÉP ====================

export function stopCopyFlight(view, settle = false) {

    if (!view.copyFlight) {

        return;
    }

    const flight = view.copyFlight;

    // Xóa trạng thái trước khi hủy animation
    view.copyFlight = null;

    // Dừng chuyển động
    flight.animation.cancel();

    // Xóa phần tử tạm
    flight.ghost.remove();

    // Xóa trạng thái ô giữ key tạm thời
    view.keyValue.classList.remove(
        "key-flight-placeholder"
    );

    // Hiển thị kết quả cuối của bước đang chạy
    if (settle) {

        view.renderFrame(
            flight.index,
            false
        );
    }
}


// ==================== ANIMATION SAO CHÉP ====================

export function animateCopy(view, frameIndex) {

    const step = view.frames[frameIndex].step;

    // Vị trí đích trong mảng chính
    const targetIndex = step.indices?.[0];

    // Vị trí nguồn trong buffer
    const left = step.mergeRange?.[0];

    const sourceIndex = targetIndex - left;

    // Giá trị cần sao chép
    const value = step.mergeBuffer?.[sourceIndex];

    const n = view.original.length;


    // Kiểm tra dữ liệu hợp lệ
    if (!Number.isInteger(targetIndex) ||
        targetIndex < 0 ||
        targetIndex >= n ||
        !Number.isInteger(value)) {

        return false;
    }


    // Lấy vùng mô phỏng chính
    const panel = view.area.closest(
        ".visualization-panel"
    );

    if (!panel) {

        return false;
    }


    // ---------- GIAI ĐOẠN 1: TÔ VÀNG BUFFER ----------

    // Xóa màu thao tác của bước trước
    // nhưng vẫn giữ nguyên giá trị mảng chính
    for (const bar of view.nodes) {

        bar.classList.remove(
            "move",
            "copy",
            "compare"
        );
    }


    // Tô vàng phần tử nguồn trong buffer
    view.renderAuxiliary(step);

    // Cập nhật con trỏ k
    renderPointers(view, step, true);

    // Giữ đúng khung phạm vi
    renderRange(view, step, true);


    // Lấy phần tử nguồn đang được tô vàng
    const source = view.bufferValues.querySelector(
        ".buffer-item.copy-source"
    );

    if (!source ||
        typeof source.animate !== "function") {

        return false;
    }


    // ---------- TÍNH TỌA ĐỘ DI CHUYỂN ----------

    const sourceRect =
        source.getBoundingClientRect();

    const barsRect =
        view.bars.getBoundingClientRect();

    const panelRect =
        panel.getBoundingClientRect();


    if (sourceRect.width === 0 ||
        barsRect.width === 0 ||
        barsRect.height === 0) {

        return false;
    }


    // Tọa độ chính giữa cột đích
    const targetX =
        barsRect.left +
        (targetIndex + 0.5) *
        barsRect.width / n;


    // Tính chiều cao của giá trị mới
    const heightPercent = Math.max(
        2,
        Math.abs(value) / view.span * 84
    );


    // Tính vị trí phía trên của cột đích
    const topPercent = value >= 0
        ? view.zeroPosition - heightPercent
        : view.zeroPosition;


    // Tọa độ giữa cột sau khi sao chép
    const targetY =
        barsRect.top +
        (topPercent + heightPercent / 2) /
        100 * barsRect.height;


    // Tọa độ chính giữa phần tử nguồn
    const sourceX =
        sourceRect.left +
        sourceRect.width / 2;

    const sourceY =
        sourceRect.top +
        sourceRect.height / 2;


    // Khoảng cách di chuyển
    const deltaX = targetX - sourceX;

    const deltaY = targetY - sourceY;


    // ---------- GIAI ĐOẠN 2: TẠO BẢN SAO ----------

    const ghost = document.createElement("div");

    ghost.className = "copy-ghost";

    ghost.textContent = String(value);

    ghost.setAttribute("aria-hidden", "true");


    // Đặt bản sao đúng vị trí phần tử nguồn
    ghost.style.left =
        `${sourceRect.left - panelRect.left
        - panel.clientLeft + panel.scrollLeft}px`;

    ghost.style.top =
        `${sourceRect.top - panelRect.top
        - panel.clientTop + panel.scrollTop}px`;

    ghost.style.width =
        `${sourceRect.width}px`;

    ghost.style.height =
        `${sourceRect.height}px`;

    panel.append(ghost);


    // ---------- GIAI ĐOẠN 3: DI CHUYỂN ----------

    const animation = ghost.animate(

        [
            {
                transform: "translate(0px, 0px)",
                opacity: 1
            },

            {
                transform:
                    `translate(${deltaX}px, ${deltaY}px)`,

                opacity: 1
            }
        ],

        {
            // Chờ để người xem thấy ô nguồn màu vàng
            delay: 180,

            // Thời gian bản sao di chuyển
            duration: 520,

            easing:
                "cubic-bezier(.22, 1, .36, 1)",

            fill: "forwards"
        }
    );


    // Đồng bộ tốc độ với bộ điều khiển
    animation.playbackRate = view.speed;


    // Lưu animation hiện tại
    const flight = {

        index: frameIndex,

        ghost: ghost,

        animation: animation
    };

    view.copyFlight = flight;


    // ---------- GIAI ĐOẠN 4: CẬP NHẬT MẢNG CHÍNH ----------

    animation.finished.then(() => {

        // Bỏ qua nếu animation đã bị hủy
        if (view.copyFlight !== flight) {

            return;
        }

        view.copyFlight = null;

        // Xóa bản sao sau khi đến đích
        ghost.remove();

        animation.cancel();


        // Cập nhật giá trị và tô vàng cột đích
        // Không tạo thêm animation hoán đổi
        view.renderFrame(
            frameIndex,
            false
        );

    }, () => {

        // Animation bị hủy khi người dùng
        // chuyển bước hoặc thay đổi dữ liệu
    });

    return true;
}


// ==================== ANIMATION ĐƯA VÀO BUFFER ====================

export function animateMove(view, frameIndex) {

    // Lấy trạng thái mô phỏng hiện tại
    const frame = view.frames[frameIndex];

    const step = frame.step;


    // Vị trí nguồn trong mảng chính
    const sourceIndex = step.indices?.[0];

    // Mảng phụ sau khi thêm phần tử
    const buffer = step.mergeBuffer ?? [];

    // Vị trí đích trong buffer
    const targetIndex = buffer.length - 1;

    // Giá trị cần đưa vào buffer
    const value = buffer[targetIndex];

    const n = view.original.length;


    // Kiểm tra dữ liệu hợp lệ
    if (!Number.isInteger(sourceIndex) ||
        sourceIndex < 0 ||
        sourceIndex >= n ||
        targetIndex < 0 ||
        !Number.isInteger(value)) {

        return false;
    }


    // Lấy vùng mô phỏng chính
    const panel = view.area.closest(
        ".visualization-panel"
    );

    if (!panel) {

        return false;
    }


    // ---------- GIAI ĐOẠN 1: ĐÁNH DẤU PHẦN TỬ ----------

    // Hiển thị màu sắc, con trỏ và khung phạm vi
    // của bước hiện tại
    view.renderFrame(frameIndex, true);


    // Lấy ID của phần tử nguồn
    const sourceId = frame.slots[sourceIndex];

    // Lấy cột tương ứng trong mảng chính
    const source = view.nodes[sourceId];


    // Lấy danh sách các phần tử trong buffer
    const bufferItems =
        view.bufferValues.querySelectorAll(
            ".buffer-item"
        );

    // Lấy ô đích trong buffer
    const target = bufferItems[targetIndex];


    // Kiểm tra các phần tử HTML
    if (!source ||
        !target ||
        typeof source.animate !== "function") {

        return false;
    }


    // ---------- GIAI ĐOẠN 2: TẠO Ô TRỐNG ----------

    // Tạm thời chưa hiển thị giá trị mới trong buffer
    target.classList.add("move-placeholder");

    target.setAttribute("aria-hidden", "true");

    target.removeAttribute("title");


    // ---------- TÍNH TỌA ĐỘ DI CHUYỂN ----------

    const sourceRect =
        source.getBoundingClientRect();

    const targetRect =
        target.getBoundingClientRect();

    const panelRect =
        panel.getBoundingClientRect();


    // Kiểm tra kích thước vùng hiển thị
    if (sourceRect.width === 0 ||
        sourceRect.height === 0 ||
        targetRect.width === 0 ||
        targetRect.height === 0) {

        // Hiển thị trực tiếp nếu không thể tạo animation
        view.renderFrame(frameIndex, false);

        return false;
    }


    // Tọa độ giữa phần tử nguồn
    const sourceX =
        sourceRect.left +
        sourceRect.width / 2;

    const sourceY =
        sourceRect.top +
        sourceRect.height / 2;


    // Tọa độ giữa ô đích trong buffer
    const targetX =
        targetRect.left +
        targetRect.width / 2;

    const targetY =
        targetRect.top +
        targetRect.height / 2;


    // Khoảng cách di chuyển
    const deltaX = targetX - sourceX;

    const deltaY = targetY - sourceY;


    // ---------- GIAI ĐOẠN 3: TẠO BẢN SAO ----------

    const ghost = document.createElement("div");

    ghost.className = "copy-ghost move-ghost";

    ghost.textContent = String(value);

    ghost.setAttribute("aria-hidden", "true");


    // Đặt bản sao ở chính giữa cột nguồn
    ghost.style.left =
        `${sourceX - targetRect.width / 2
        - panelRect.left
        - panel.clientLeft
        + panel.scrollLeft}px`;

    ghost.style.top =
        `${sourceY - targetRect.height / 2
        - panelRect.top
        - panel.clientTop
        + panel.scrollTop}px`;


    // Kích thước bản sao bằng kích thước ô buffer
    ghost.style.width =
        `${targetRect.width}px`;

    ghost.style.height =
        `${targetRect.height}px`;


    // Thêm bản sao vào vùng mô phỏng
    panel.append(ghost);


    // ---------- GIAI ĐOẠN 4: DI CHUYỂN ----------

    const animation = ghost.animate(

        [
            {
                transform: "translate(0px, 0px)",

                opacity: 1
            },

            {
                transform:
                    `translate(${deltaX}px, ${deltaY}px)`,

                opacity: 1
            }
        ],

        {
            // Chờ để quan sát phần tử được chọn
            delay: 180,

            // Thời gian di chuyển
            duration: 520,

            // Hiệu ứng chuyển động mượt
            easing:
                "cubic-bezier(.22, 1, .36, 1)",

            fill: "forwards"
        }
    );


    // Đồng bộ với tốc độ mô phỏng
    animation.playbackRate = view.speed;


    // Dùng chung cơ chế quản lý animation copy
    const flight = {

        index: frameIndex,

        ghost: ghost,

        animation: animation
    };

    view.copyFlight = flight;


    // ---------- GIAI ĐOẠN 5: HOÀN THÀNH ----------

    animation.finished.then(() => {

        // Bỏ qua nếu animation đã bị hủy
        if (view.copyFlight !== flight) {

            return;
        }


        // Xóa trạng thái animation
        view.copyFlight = null;


        // Xóa bản sao khi đã đến buffer
        ghost.remove();

        animation.cancel();


        // Hiển thị giá trị chính thức trong buffer
        view.renderFrame(
            frameIndex,
            false
        );

    }, () => {

        // Animation bị hủy khi người dùng
        // chuyển bước hoặc thay đổi dữ liệu
    });

    return true;
}


// ==================== ANIMATION LẤY VÀ CHÈN KEY ====================

export function animateKeyTransfer(view, frameIndex) {

    // Lấy trạng thái hiện tại và trước đó
    const step = view.frames[frameIndex].step;

    const previousStep =
        view.frames[frameIndex - 1]?.step;

    // Xác định đang lấy hay chèn key
    const extracting = step.type === "select";


    // ---------- LẤY DỮ LIỆU KEY ----------

    // Khi chèn key, KeyValue của bước hiện tại
    // đã là null nên phải lấy từ bước trước
    const value = extracting
        ? step.keyValue
        : previousStep?.keyValue;


    // Vị trí lấy hoặc chèn key
    const index = extracting
        ? step.holeIndex
        : step.indices?.[0];

    const n = view.original.length;


    // Kiểm tra dữ liệu hợp lệ
    if (!Number.isInteger(value) ||
        !Number.isInteger(index) ||
        index < 0 ||
        index >= n ||
        !previousStep) {

        return false;
    }


    // Lấy vùng mô phỏng
    const panel = view.area.closest(
        ".visualization-panel"
    );

    if (!panel ||
        typeof view.keyValue.animate !== "function") {

        return false;
    }


    // ---------- CHUẨN BỊ TRẠNG THÁI ----------

    if (extracting) {

        // Hiển thị trạng thái đã lấy key ra
        // Mảng chính xuất hiện ô trống
        view.renderFrame(frameIndex, false);

    } else {

        // Giữ nguyên trạng thái trước khi chèn
        // để ô trống chưa bị lấp đầy
        view.renderFrame(frameIndex - 1, false);

        // Cập nhật con trỏ của bước insert
        renderPointers(view, step, true);

        // Cập nhật khung phạm vi
        renderRange(view, step, true);

        // Xóa màu thao tác trước đó
        for (const bar of view.nodes) {

            bar.classList.remove(
                "compare",
                "move",
                "insert"
            );
        }
    }


    // ---------- TÍNH TỌA ĐỘ ----------

    const barsRect =
        view.bars.getBoundingClientRect();

    const keyRect =
        view.keyValue.getBoundingClientRect();

    const panelRect =
        panel.getBoundingClientRect();


    // Kiểm tra vùng hiển thị
    if (barsRect.width === 0 ||
        barsRect.height === 0 ||
        keyRect.width === 0 ||
        keyRect.height === 0) {

        return false;
    }


    // Tính chiều cao cột tương ứng với key
    const heightPercent = Math.max(
        2,
        Math.abs(value) / view.span * 84
    );


    // Tính vị trí phía trên của cột
    const topPercent = value >= 0
        ? view.zeroPosition - heightPercent
        : view.zeroPosition;


    // Tọa độ của key trong mảng chính
    const barPosition = {

        x: barsRect.left +
            (index + 0.5) * barsRect.width / n,

        y: barsRect.top +
            (topPercent + heightPercent / 2) /
            100 * barsRect.height,

        width: barsRect.width / n * 0.8,

        height: Math.max(
            3,
            heightPercent / 100 * barsRect.height
        )
    };


    // Tọa độ của ô giữ key
    const keyPosition = {

        x: keyRect.left + keyRect.width / 2,

        y: keyRect.top + keyRect.height / 2,

        width: keyRect.width,

        height: keyRect.height
    };


    // Xác định nguồn và đích
    const source = extracting
        ? barPosition
        : keyPosition;

    const target = extracting
        ? keyPosition
        : barPosition;


    // Khoảng cách cần di chuyển
    const deltaX = target.x - source.x;

    const deltaY = target.y - source.y;


    // ---------- TẠO PHẦN TỬ DI CHUYỂN ----------

    const ghost = document.createElement("div");

    ghost.className = "copy-ghost key-ghost";

    ghost.textContent = String(value);

    ghost.setAttribute("aria-hidden", "true");


    // Đặt phần tử tại vị trí nguồn
    ghost.style.left =
        `${source.x - panelRect.left
        - panel.clientLeft
        + panel.scrollLeft}px`;

    ghost.style.top =
        `${source.y - panelRect.top
        - panel.clientTop
        + panel.scrollTop}px`;


    // Kích thước ban đầu của phần tử
    ghost.style.width =
        `${source.width}px`;

    ghost.style.height =
        `${source.height}px`;

    ghost.style.transform =
        "translate(-50%, -50%)";


    // Tạm thời ẩn giá trị tại ô giữ key
    // nhưng vẫn giữ nguyên kích thước
    view.keyValue.classList.add(
        "key-flight-placeholder"
    );


    // Thêm phần tử di chuyển
    panel.append(ghost);


    // ---------- THỰC HIỆN ANIMATION ----------

    const animation = ghost.animate(

        [
            {
                transform:
                    "translate(0px, 0px) translate(-50%, -50%)",

                width: `${source.width}px`,

                height: `${source.height}px`,

                opacity: 1
            },

            {
                transform:
                    `translate(${deltaX}px, ${deltaY}px) translate(-50%, -50%)`,

                width: `${target.width}px`,

                height: `${target.height}px`,

                opacity: 1
            }
        ],

        {
            // Đánh dấu key trước khi di chuyển
            delay: 180,

            // Thời gian di chuyển
            duration: 520,

            easing:
                "cubic-bezier(.22, 1, .36, 1)",

            // Giữ phần tử hiển thị trong lúc chờ
            fill: "both"
        }
    );


    // Đồng bộ tốc độ mô phỏng
    animation.playbackRate = view.speed;


    // Dùng chung bộ quản lý animation
    const flight = {

        index: frameIndex,

        ghost: ghost,

        animation: animation
    };

    view.copyFlight = flight;


    // ---------- HOÀN THÀNH ANIMATION ----------

    animation.finished.then(() => {

        // Bỏ qua nếu animation đã bị hủy
        if (view.copyFlight !== flight) {

            return;
        }

        view.copyFlight = null;


        // Xóa phần tử di chuyển
        ghost.remove();

        animation.cancel();


        // Hiển thị trạng thái chính thức
        view.renderFrame(
            frameIndex,
            false
        );

    }, () => {

        // Animation bị hủy khi tua,
        // đặt lại hoặc thay đổi thuật toán
    });

    return true;
}
