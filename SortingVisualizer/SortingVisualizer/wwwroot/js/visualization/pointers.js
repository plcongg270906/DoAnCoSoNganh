// Quản lý con trỏ thuật toán và khung phạm vi xử lý.
// Trạng thái hiển thị được chia sẻ với Visualizer qua tham số view.

// ==================== ĐẾM CON TRỎ TRÙNG VỊ TRÍ ====================

export function getMaxPointerLanes(view, steps) {

    let maxLanes = 1;

    const n = view.original.length;

    for (const step of steps) {

        const counts = new Map();

        const pointers = step.pointers ?? {};

        for (const index of Object.values(pointers)) {

            if (!Number.isInteger(index) ||
                index < 0 ||
                index >= n) {

                continue;
            }

            const count =
                (counts.get(index) ?? 0) + 1;

            counts.set(index, count);

            maxLanes = Math.max(
                maxLanes,
                count
            );
        }
    }

    return maxLanes;
}

// ==================== TẠO CON TRỎ ====================

function createPointer(view, name) {

    // Tái sử dụng con trỏ đã tồn tại
    if (view.pointerNodes.has(name)) {

        return view.pointerNodes.get(name);
    }

    // Tên hiển thị rút gọn
    const labels = {

        selectedIndex: "sel",

        pivotIndex: "pivot",

        holeIndex: "hole",

        left: "L",

        right: "R"
    };

    // Tạo con trỏ
    const pointer = document.createElement("div");

    pointer.className = "array-pointer";

    pointer.dataset.pointer = name;

    // Tạo nhãn
    const label = document.createElement("span");

    label.className = "pointer-label";

    label.textContent = labels[name] ?? name;

    pointer.append(label);

    // Thêm vào vùng mô phỏng
    view.pointerLayer.append(pointer);

    // Lưu để tái sử dụng
    view.pointerNodes.set(name, pointer);

    return pointer;
}

// ==================== HIỂN THỊ CON TRỎ ====================

export function renderPointers(view, step, animate = true) {

    const n = view.original.length;

    if (n === 0 || view.pointerLayer.hidden) {

        return;
    }

    // Sao chép dữ liệu con trỏ để không làm thay đổi
    // trạng thái gốc do Backend trả về
    const pointers = { ...(step.pointers ?? {}) };

    // Selection Sort: ẩn con trỏ sel khi hoán đổi
    // để tránh sai lệch với trạng thái biến C#
    if (view.algorithm === "selection" &&
        step.type === "swap") {

        delete pointers.selectedIndex;
    }

    // Quick Sort: ẩn con trỏ i khi chưa có
    // phần tử nào thỏa mãn điều kiện phân hoạch
    if (view.algorithm === "quick" &&
        step.partitionRange?.length === 2) {

        const [left, right] = step.partitionRange;

        if (Number.isInteger(pointers.i) &&
            (pointers.i < left ||
                pointers.i > right)) {

            delete pointers.i;
        }
    }

    // Heap Sort: tạm ẩn sel khi thực hiện hoán đổi
    if (view.algorithm === "heap") {

        // Luôn ẩn con trỏ i
        delete pointers.i;

        if (step.type === "swap") {

            // Ẩn sel khi hoán đổi
            delete pointers.selectedIndex;

            // Ẩn root khi hoán đổi nút gốc
            // với phần tử cuối Heap
            if (Number.isInteger(step.pointers?.i)) {

                delete pointers.root;
            }
        }
    }

    // Danh sách con trỏ đang hoạt động
    const activeNames = new Set();

    // Đếm số con trỏ tại từng vị trí
    const countsByIndex = new Map();


    // Ưu tiên các con trỏ chính nằm phía dưới
    const priority = [
        "i", "j", "k",
        "root", "left", "right"
    ];

    function getPriority(name) {

        const index = priority.indexOf(name);

        return index === -1
            ? priority.length
            : index;
    }

    const entries = Object.entries(pointers)
        .sort((a, b) =>
            getPriority(a[0]) - getPriority(b[0])
        );


    // Duyệt từng con trỏ
    for (const [name, index] of entries) {

        // Kiểm tra vị trí hợp lệ
        if (!Number.isInteger(index) ||
            index < 0 ||
            index >= n) {

            continue;
        }

        activeNames.add(name);

        // Lấy hoặc tạo con trỏ
        const pointer = createPointer(view, name);

        const wasVisible =
            pointer.classList.contains("visible");


        // Bật hoặc tắt chuyển động
        pointer.style.transition =
            animate && wasVisible
                ? ""
                : "none";


        // ---------- VỊ TRÍ NGANG ----------

        const slotWidth = 100 / n;

        const position =
            (index + 0.5) * slotWidth;

        pointer.style.left = `${position}%`;


        // ---------- KIỂM TRA TRÙNG VỊ TRÍ ----------

        const count =
            countsByIndex.get(index) ?? 0;

        countsByIndex.set(
            index,
            count + 1
        );


        // ---------- CON TRỎ PHÍA DƯỚI ----------

        if (count === 0) {

            pointer.dataset.side = "bottom";

            pointer.dataset.stacked = "false";

            pointer.style.top =
                "calc(100% - 24px)";
        }


        // ---------- CON TRỎ PHÍA TRÊN ----------

        else {

            pointer.dataset.side = "top";

            // Hàng đầu tiên phía trên có mũi tên
            pointer.dataset.stacked =
                String(count > 1);

            // Tính vị trí của hàng phía trên
            const offset =
                14 + (count - 1) * 31;

            pointer.style.top =
                `calc(var(--pointer-top-extra) - ${offset}px)`;
        }


        // Thông tin đầy đủ của con trỏ
        pointer.title = `${name} = ${index}`;

        // Hiển thị
        pointer.classList.add("visible");
    }


    // ---------- ẨN CON TRỎ KHÔNG CÒN SỬ DỤNG ----------

    for (const [name, pointer] of
        view.pointerNodes) {

        if (!activeNames.has(name)) {

            pointer.style.transition =
                animate ? "" : "none";

            pointer.classList.remove("visible");
        }
    }
}

// ==================== XÁC ĐỊNH PHẠM VI XỬ LÝ ====================

function getActiveRange(view, step) {

    const n = view.original.length;

    // Không hiển thị khi chưa bắt đầu
    // hoặc đã hoàn thành thuật toán
    if (n === 0 ||
        step.type === "initial" ||
        step.type === "done") {

        return null;
    }


    // ---------- Insertion Sort ----------

    if (view.algorithm === "insertion") {

        // Lấy vị trí ban đầu của key
        const i = step.pointers?.i;

        // Kiểm tra vị trí hợp lệ
        if (!Number.isInteger(i) ||
            i < 0 ||
            i >= n) {

            return null;
        }

        // Phạm vi đang được xử lý
        return {
            left: 0,
            right: i,
            mid: null
        };
    }

    // ---------- Bubble Sort ----------

    if (view.algorithm === "bubble") {

        // Các vị trí đã sắp xếp hoàn tất
        const sorted = new Set(
            step.sortedIndices ?? []
        );

        // Bắt đầu từ cuối mảng
        let right = n - 1;

        // Bỏ qua những vị trí đã hoàn thành
        while (right >= 0 && sorted.has(right)) {

            right--;
        }

        // Không còn phần tử chưa sắp xếp
        if (right < 0) {

            return null;
        }

        // Phạm vi chưa sắp xếp
        return {

            left: 0,

            right: right,

            mid: null
        };
    }

    // ---------- Selection Sort ----------

    if (view.algorithm === "selection") {

        // Tập hợp các vị trí đã hoàn thành
        const sorted = new Set(
            step.sortedIndices ?? []
        );

        // Tìm vị trí đầu tiên chưa được sắp xếp
        let left = 0;

        while (left < n && sorted.has(left)) {

            left++;
        }

        // Không còn phần tử cần xử lý
        if (left >= n) {

            return null;
        }

        // Phạm vi chưa được sắp xếp
        return {

            left: left,

            right: n - 1,

            mid: null
        };
    }

    // ---------- Merge Sort ----------

    if (view.algorithm === "merge" &&
        step.mergeRange?.length === 3) {

        const [left, mid, right] =
            step.mergeRange;

        return {
            left: left,
            right: right,
            mid: mid
        };
    }


    // ---------- Quick Sort ----------

    if (view.algorithm === "quick" &&
        step.partitionRange?.length === 2) {

        const [left, right] =
            step.partitionRange;

        return {
            left: left,
            right: right,
            mid: null
        };
    }


    // ---------- Heap Sort ----------

    if (view.algorithm === "heap" &&
        Number.isInteger(step.heapSize) &&
        step.heapSize > 0) {

        return {
            left: 0,
            right: step.heapSize - 1,
            mid: null
        };
    }


    // Các thuật toán chưa sử dụng khung
    return null;
}


// ==================== HIỂN THỊ KHUNG PHẠM VI ====================

export function renderRange(view, step, animate = true) {

    const n = view.original.length;

    // Lấy phạm vi đang xử lý
    const range = getActiveRange(view, step);


    // Ẩn khung nếu không có phạm vi hợp lệ
    if (!range ||
        !Number.isInteger(range.left) ||
        !Number.isInteger(range.right) ||
        range.left < 0 ||
        range.right >= n ||
        range.left > range.right) {

        view.rangeBox.style.transition = animate
            ? ""
            : "none";

        view.rangeBox.classList.remove("visible");

        view.rangeDivider.hidden = true;

        return;
    }


    const { left, right, mid } = range;


    // Kiểm tra khung đã xuất hiện chưa
    const wasVisible =
        view.rangeBox.classList.contains("visible");


    // Chỉ tạo chuyển động nếu khung
    // đã xuất hiện ở bước trước
    view.rangeBox.style.transition =
        animate && wasVisible
            ? ""
            : "none";


    // Chiều rộng của mỗi vị trí trong mảng
    const slotWidth = 100 / n;


    // Số phần tử trong phạm vi xử lý
    const count = right - left + 1;


    // Tính vị trí bắt đầu của khung
    view.rangeBox.style.left =
        `${left * slotWidth}%`;


    // Tính chiều rộng của khung
    view.rangeBox.style.width =
        `${count * slotWidth}%`;


    // Hiển thị khung
    view.rangeBox.classList.add("visible");


    // ---------- Đường phân chia Merge Sort ----------

    const showDivider =
        view.algorithm === "merge" &&
        Number.isInteger(mid) &&
        mid >= left &&
        mid < right;


    view.rangeDivider.hidden = !showDivider;


    if (showDivider) {

        // Vị trí phân chia tính theo chiều rộng khung
        const position =
            (mid - left + 1) / count * 100;


        view.rangeDivider.style.transition =
            animate && wasVisible
                ? ""
                : "none";


        view.rangeDivider.style.left =
            `${position}%`;
    }
}
