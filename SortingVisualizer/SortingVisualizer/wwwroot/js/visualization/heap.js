// Quản lý việc tạo và cập nhật cây Heap.
// Trạng thái hiển thị được chia sẻ với Visualizer qua tham số view.

// ==================== HÀM TẠO PHẦN TỬ SVG ====================

function createSvg(tag, attributes = {}) {

    const element = document.createElementNS(
        "http://www.w3.org/2000/svg",
        tag
    );

    for (const [name, value] of
        Object.entries(attributes)) {

        element.setAttribute(
            name,
            String(value)
        );
    }

    return element;
}


// ==================== KHỞI TẠO CÂY HEAP ====================

function createHeapView(view) {

    view.heapTree.replaceChildren();

    const n = view.original.length;

    if (n === 0) {
        return;
    }

    // ---------- KÍCH THƯỚC CÂY ----------

    const depth = Math.floor(Math.log2(n));

    const width = Math.max(
        320,
        2 ** depth * 84
    );

    const height = (depth + 1) * 100 + 8;

    view.heapTree.setAttribute(
        "viewBox",
        `0 0 ${width} ${height}`
    );

    view.heapTree.style.minWidth = "";

    // Lưu tọa độ các vị trí
    const positions = [];

    // Lưu nút theo ID phần tử
    const nodes = [];

    // Lưu đường nối
    const edges = [];

    // Lưu nhãn con trỏ
    const pointerLabels = [];


    // ---------- TÍNH TỌA ĐỘ ----------

    for (let i = 0; i < n; i++) {

        const level = Math.floor(
            Math.log2(i + 1)
        );

        const firstIndex = 2 ** level - 1;

        const position = i - firstIndex;

        const count = 2 ** level;

        positions.push({

            x: (position + 0.5)
                * width / count,

            y: 28 + level * 100
        });
    }


    // ---------- TẠO ĐƯỜNG NỐI ----------

    for (let i = 1; i < n; i++) {

        const parent = Math.floor(
            (i - 1) / 2
        );

        const edge = createSvg("line", {

            x1: positions[parent].x,
            y1: positions[parent].y,

            x2: positions[i].x,
            y2: positions[i].y,

            class: "heap-edge"
        });

        view.heapTree.append(edge);

        edges[i] = edge;
    }


    // ---------- TẠO CÁC NÚT CỐ ĐỊNH ----------

    for (let id = 0; id < n; id++) {

        const value = view.original[id];

        const group = createSvg("g", {

            class: "heap-node",

            "data-id": id
        });

        // Hình tròn của nút
        const circle = createSvg("circle", {

            cx: 0,
            cy: 0,
            r: 21
        });

        // Giá trị của nút
        const label = createSvg("text", {

            x: 0,
            y: 0,

            "font-size": Math.min(
                14,
                64 / String(value).length
            )
        });

        label.textContent = String(value);

        // Nhóm hình ảnh bên trong nút
        const body = createSvg("g", {

            class: "heap-node-body"
        });

        body.append(circle, label);

        group.append(body);

        // Ghi nhận vị trí ban đầu của nút
        group.dataset.slot = String(id);

        // Đặt nút ở vị trí ban đầu
        const { x, y } = positions[id];

        group.style.transition = "none";

        group.style.transform =
            `translate(${x}px, ${y}px)`;

        view.heapTree.append(group);

        nodes[id] = group;
    }


    // ---------- TẠO CHỈ SỐ VÀ CON TRỎ ----------

    for (let i = 0; i < n; i++) {

        const { x, y } = positions[i];

        // Chỉ số vị trí cố định
        const index = createSvg("text", {

            x: x,
            y: y + 34,

            fill: "var(--muted)",

            "font-size": 10,

            "text-anchor": "middle"
        });

        index.textContent = `[${i}]`;

        view.heapTree.append(index);


        // Nhãn con trỏ tại vị trí
        const pointerText = createSvg("text", {

            x: x,
            y: y + 50,

            class: "heap-pointer-text",

            "text-anchor": "middle",

            "font-size": 11
        });

        view.heapTree.append(pointerText);

        pointerLabels[i] = pointerText;
    }


    // ---------- LƯU CẤU TRÚC CÂY ----------

    view.heapView = {

        positions,

        nodes,

        edges,

        pointerLabels,

        lastFrame: null
    };
}

// ==================== XÁC ĐỊNH ĐƯỜNG NỐI HEAP ====================

function getHeapPath(from, to) {

    const ancestors = new Set();

    const edges = new Set();

    let current = from;


    // Tìm các nút tổ tiên của nút nguồn
    while (current >= 0) {

        ancestors.add(current);

        if (current === 0) {
            break;
        }

        current = Math.floor(
            (current - 1) / 2
        );
    }


    // Tìm tổ tiên chung
    current = to;

    while (!ancestors.has(current)) {

        edges.add(current);

        current = Math.floor(
            (current - 1) / 2
        );
    }

    const commonAncestor = current;


    // Lấy đường nối từ nguồn tới tổ tiên chung
    current = from;

    while (current !== commonAncestor) {

        edges.add(current);

        current = Math.floor(
            (current - 1) / 2
        );
    }

    return edges;
}


// ==================== CẬP NHẬT CÂY HEAP ====================

export function renderHeap(view, step, frame, animate = true) {

    const n = view.original.length;

    if (n === 0 || !frame) {
        return;
    }

    // Chỉ tạo cây nếu chưa tồn tại
    if (!view.heapView ||
        !view.heapTree.contains(view.heapView.nodes[0])) {

        createHeapView(view);

        animate = false;
    }

    const {

        positions,

        nodes,

        edges,

        pointerLabels

    } = view.heapView;


    // Số phần tử còn thuộc Heap
    const heapSize = step.type === "initial"
        ? n
        : (step.heapSize ?? n);

    // Tránh phát lại hiệu ứng khi người dùng tạm dừng, tua tiến trình hoặc đặt lại
    // Xác định bước mô phỏng trước đó
    const previousFrame = view.heapView.lastFrame;

    const frameChanged = previousFrame !== frame;

    // Chỉ chạy Rise / Sink khi tiến một bước
    const isForward = previousFrame !== null &&
        view.frames.indexOf(frame) ===
        view.frames.indexOf(previousFrame) + 1;

    const animateSwap =
        animate &&
        isForward &&
        step.type === "swap";

    // ---------- CẬP NHẬT VỊ TRÍ CÁC NÚT ----------

    for (let id = 0; id < n; id++) {

        // Lấy nút theo ID cố định
        const node = nodes[id];

        // Tìm vị trí hiện tại của phần tử
        const index = frame.slots.indexOf(id);

        if (index === -1) {
            continue;
        }

        const { x, y } = positions[index];


        // ---------- HIỆU ỨNG RISE / SINK ----------

        // Vị trí trước khi di chuyển
        const oldIndex = Number(node.dataset.slot);

        // Nhóm hình ảnh bên trong nút
        const body = node.querySelector(
            ".heap-node-body"
        );

        if (body && (frameChanged || !animate)) {

            // Xóa hiệu ứng trước đó
            body.classList.remove(
                "rise",
                "sink"
            );

            if (animateSwap &&
                Number.isInteger(oldIndex) &&
                oldIndex >= 0 &&
                oldIndex < n &&
                oldIndex !== index) {

                const oldY = positions[oldIndex].y;

                const newY = positions[index].y;

                // Cho phép hiệu ứng chạy lại
                body.getBoundingClientRect();

                // Nút di chuyển lên tầng trên
                if (newY < oldY) {

                    body.classList.add("rise");
                }

                // Nút di chuyển xuống tầng dưới
                else if (newY > oldY) {

                    body.classList.add("sink");
                }
            }
        }


        // Lưu vị trí mới của nút
        node.dataset.slot = String(index);


        // Bật hoặc tắt animation
        node.style.transition = animate
            ? ""
            : "none";

        // Di chuyển nút đến tọa độ mới
        node.style.transform =
            `translate(${x}px, ${y}px)`;

        // Lấy trạng thái giống mảng chính
        const state = view.getBarClass(
            step,
            index
        );

        node.setAttribute(
            "class",
            `heap-node ${state}`
        );

        // Nút đã hoàn thành
        if (index >= heapSize ||
            step.type === "done") {

            node.classList.add("sorted");
        }
    }

    // ---------- CẬP NHẬT ĐƯỜNG NỐI ----------

    let activeEdges = new Set();

    let edgeState = "";

    const indices = step.indices ?? [];


    // So sánh hoặc hoán đổi
    if ((step.type === "compare" ||
        step.type === "swap") &&
        indices.length === 2) {

        const [from, to] = indices;

        if (Number.isInteger(from) &&
            Number.isInteger(to) &&
            from >= 0 && from < heapSize &&
            to >= 0 && to < heapSize) {

            activeEdges = getHeapPath(
                from,
                to
            );

            edgeState = step.type;
        }
    }


    // Chọn nút con làm selectedIndex
    if (step.type === "select") {

        const root = step.pointers?.root;

        const selected =
            step.pointers?.selectedIndex;

        if (Number.isInteger(root) &&
            Number.isInteger(selected) &&
            root >= 0 && root < heapSize &&
            selected >= 0 && selected < heapSize) {

            activeEdges = getHeapPath(
                root,
                selected
            );

            edgeState = "selected";
        }
    }

    // Cập nhật từng đường nối
    for (let i = 1; i < n; i++) {

        const edge = edges[i];

        // Xóa hiệu ứng của bước trước
        edge.classList.remove(
            "compare",
            "selected",
            "swap"
        );

        const inactive = i >= heapSize;

        // Đường nối ngoài Heap
        edge.classList.toggle(
            "inactive",
            inactive
        );

        // Làm nổi bật đường nối đang xử lý
        if (!inactive &&
            activeEdges.has(i) &&
            edgeState) {

            edge.classList.add(edgeState);
        }
    }



    // ---------- CẬP NHẬT CON TRỎ ----------

    const pointers = {
        ...(step.pointers ?? {})
    };

    // Luôn ẩn con trỏ i trên cây Heap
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

    const pointerStyles = {

        root: {
            label: "root",
            color: "var(--flag)"
        },

        left: {
            label: "L",
            color: "var(--compare)"
        },

        right: {
            label: "R",
            color: "var(--swap)"
        },

        selectedIndex: {
            label: "sel",
            color: "var(--flag)"
        },

        i: {
            label: "i",
            color: "var(--compare)"
        }
    };


    for (let i = 0; i < n; i++) {

        const pointerText = pointerLabels[i];

        // Xóa nhãn cũ
        pointerText.replaceChildren();

        // Không hiển thị con trỏ ngoài Heap
        if (i >= heapSize) {
            continue;
        }

        // Tìm con trỏ tại vị trí hiện tại
        const activePointers = Object.entries(
            pointers
        ).filter(([name, position]) =>
            position === i
        );

        activePointers.forEach(([name], order) => {

            const style = pointerStyles[name] ?? {

                label: name,

                color: "var(--flag)"
            };

            // Phân cách các con trỏ trùng vị trí
            if (order > 0) {

                const separator = createSvg(
                    "tspan",
                    {
                        fill: "var(--muted)"
                    }
                );

                separator.textContent = " / ";

                pointerText.append(separator);
            }

            // Tạo nhãn màu tương ứng
            const label = createSvg("tspan", {

                fill: style.color
            });

            label.textContent = style.label;

            pointerText.append(label);
        });
    }

    // Lưu bước hiện tại cho lần cập nhật tiếp theo
    view.heapView.lastFrame = frame;
}
