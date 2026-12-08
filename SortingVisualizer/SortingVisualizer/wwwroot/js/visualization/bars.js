// Quản lý các cột, nhãn giá trị, màu sắc và ô trống của mảng chính.
// Trạng thái hiển thị được chia sẻ với Visualizer qua tham số view.

// ==================== TẠO CÁC CỘT ====================

export function createBars(view) {

    for (let i = 0; i < view.original.length; i++) {

        // Tạo cột
        const bar = document.createElement("div");

        bar.className = "bar";

        // ID không thay đổi trong quá trình sắp xếp
        bar.dataset.id = String(i);


        // Tạo nhãn giá trị
        const label = document.createElement("span");

        label.className = "bar-value";

        label.textContent =
            String(view.original[i]);

        bar.append(label);

        view.bars.append(bar);

        view.nodes.push(bar);


        // Tạo chỉ số vị trí trong mảng
        const index = document.createElement("span");

        index.textContent = `[${i}]`;

        index.style.flex = "1";
        index.style.textAlign = "center";

        view.indices.append(index);
    }

    // Tạo các cột tạm thời cho Merge Sort
    if (view.algorithm === "merge") {

        const n = view.original.length;

        for (let i = 0; i < n; i++) {

            // Sao chép cấu trúc của cột gốc
            const bar = view.nodes[i].cloneNode(true);

            // Gán ID tạm thời
            bar.dataset.id = String(n + i);

            // Mặc định không hiển thị
            bar.hidden = true;

            // Thêm vào vùng mô phỏng
            view.bars.append(bar);

            // Lưu vào danh sách các cột
            view.nodes.push(bar);
        }
    }

    // Tạo ô trống dành cho Insertion Sort
    view.hole = document.createElement("div");

    view.hole.className = "bar hole";

    view.hole.hidden = true;

    view.bars.append(view.hole);
}


// ==================== XÁC ĐỊNH MÀU SẮC ====================

export function getBarClass(view, step, index) {

    // Ưu tiên vị trí đã hoàn thành
    if (step.sortedIndices?.includes(index)) {

        return "sorted";
    }

    // Pivot trong Quick Sort
    if (step.pivotIndex === index) {

        return "pivot";
    }

    // Vị trí đang được xử lý
    if (step.indices?.includes(index)) {

        switch (step.type) {

            case "compare":
                return "compare";

            case "swap":
                return "swap";

            case "select":
                return "selected";

            case "move":
                return "move";

            case "copy":
                return "copy";

            case "insert":
                return "insert";

            case "split":
                return "split";

            case "merge":
                return "merge";

            case "heap":
                return "heap";
        }
    }


    // Xác định phần tử nằm ngoài đoạn Merge Sort
    if (step.mergeRange?.length === 3) {

        const [left, mid, right] =
            step.mergeRange;

        if (index < left || index > right) {

            return "outside-range";
        }
    }


    // Xác định phần tử nằm ngoài vùng phân hoạch
    if (step.partitionRange?.length === 2) {

        const [left, right] =
            step.partitionRange;

        if (index < left || index > right) {

            return "outside-range";
        }
    }

    // Làm mờ phần tử chưa được xét trong Insertion Sort
    if (view.algorithm === "insertion" &&
        Number.isInteger(step.pointers?.i) &&
        index > step.pointers.i) {

        return "outside-range";
    }

    return "";
}


// ==================== TÍNH VỊ TRÍ CỘT ====================

// Tính chiều cao và vị trí cột
export function getBarGeometry(view, value) {

    const height = Math.max(
        2,
        Math.abs(value) / view.span * 84
    );

    const top = value >= 0
        ? view.zeroPosition - height
        : view.zeroPosition;

    return { height, top };
}

function positionBar(view, bar, index, value) {

    const n = view.original.length;

    // Chiều rộng của một vị trí
    const slotWidth = 100 / n;

    // Cột chiếm 80% vị trí
    bar.style.width = `${slotWidth * 0.8}%`;

    // Tạo khoảng cách giữa các cột
    bar.style.left = `${slotWidth * 0.1}%`;

    // Di chuyển ngang bằng transform
    bar.style.transform =
        `translateX(${index * 125}%)`;


    // Tính chiều cao và vị trí cột
    const { height, top } = getBarGeometry(view, value);

    bar.style.top = `${top}%`;

    bar.style.height = `${height}%`;


    // Xử lý nhãn của cột quá thấp
    bar.classList.toggle(
        "small",
        height < 15
    );

    bar.classList.toggle(
        "negative",
        value < 0
    );
}


// ==================== Ô TRỐNG INSERTION SORT ====================

function renderHole(view, step, animate) {

    if (!view.hole) {

        return;
    }

    if (step.holeIndex == null) {

        view.hole.hidden = true;

        return;
    }

    const n = view.original.length;

    const slotWidth = 100 / n;

    view.hole.hidden = false;

    view.hole.style.transition = animate
        ? ""
        : "none";

    view.hole.style.width =
        `${slotWidth * 0.8}%`;

    view.hole.style.left =
        `${slotWidth * 0.1}%`;

    view.hole.style.transform =
        `translateX(${step.holeIndex * 125}%)`;

    view.hole.style.height = "14%";

    view.hole.style.top =
        `${Math.max(0, view.zeroPosition - 14)}%`;

    view.hole.title = "Vị trí trống";
}


// ==================== CẬP NHẬT CÁC CỘT ====================

export function renderBars(view, step, frame, animate = true) {

    // Cập nhật từng cột dựa trên ID
    for (let id = 0; id < view.nodes.length; id++) {

        const bar = view.nodes[id];

        // Tìm vị trí hiện tại của phần tử
        const index = frame.slots.indexOf(id);


        // Phần tử key đang được giữ tạm
        if (index === -1) {

            bar.hidden = true;

            continue;
        }

        bar.hidden = false;


        // Bật hoặc tắt chuyển động
        bar.style.transition = animate
            ? ""
            : "none";


        // Cập nhật lớp màu sắc
        bar.className = "bar";

        const state = getBarClass(
            view,
            step,
            index
        );

        if (state) {

            bar.classList.add(state);
        }


        // Xác định giá trị của cột
        const value = id < view.original.length
            ? view.original[id]
            : step.array[index];


        // Cập nhật nhãn giá trị
        const label = bar.querySelector(".bar-value");

        const valueText = String(value);

        label.textContent = valueText;

        // Lưu độ dài của giá trị để CSS điều chỉnh cỡ chữ
        label.style.setProperty(
            "--label-length",
            String(valueText.length)
        );

        // Cập nhật vị trí và chiều cao cột
        positionBar(
            view,
            bar,
            index,
            value
        );


        // Hiển thị giá trị khi rê chuột
        bar.title =
            `Vị trí ${index}: ${value}`;
    }


    // Hiển thị ô trống của Insertion Sort
    renderHole(view, step, animate);
}
