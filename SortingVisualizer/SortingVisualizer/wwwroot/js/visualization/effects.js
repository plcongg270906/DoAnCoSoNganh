// Quản lý hiệu ứng hoàn thành sắp xếp (Completion Wave).
// Trạng thái được chia sẻ với Visualizer qua tham số view.

// ==================== HỦY COMPLETION WAVE ====================

export function stopCompletionWave(view) {

    // Hủy toàn bộ animation đang tồn tại
    for (const animation of view.completionAnimations) {

        animation.cancel();
    }

    // Xóa danh sách animation
    view.completionAnimations = [];

    // Xóa trạng thái hoàn thành
    view.completionFrame = null;
}

// ==================== COMPLETION WAVE ====================

export function renderCompletionWave(view, frame, animate = true) {

    const step = frame.step;


    // ---------- KIỂM TRA TRẠNG THÁI ----------

    // Nếu chưa hoàn thành thì hủy hiệu ứng cũ
    if (step.type !== "done") {

        if (view.completionFrame !== null) {

            stopCompletionWave(view);
        }

        return;
    }


    // Không chạy lại animation ở cùng một bước
    if (view.completionFrame === frame) {

        return;
    }


    // Xóa hiệu ứng cũ
    stopCompletionWave(view);


    // Ghi nhận bước hoàn thành
    view.completionFrame = frame;


    // Không chạy animation khi tua trực tiếp
    if (!animate) {

        return;
    }


    // Tôn trọng thiết lập giảm chuyển động
    if (window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches) {

        return;
    }

    // ---------- THIẾT LẬP ANIMATION ----------

    // Thời gian giữa hai phần tử liên tiếp
    const stagger = 85;

    // Thời gian animation của mỗi phần tử
    const duration = 520;


    // Hàm tạo animation cho một phần tử
    const playWave = (element, index, allowScale = false) => {

        if (!element ||
            typeof element.animate !== "function") {

            return;
        }


        const animation = element.animate(

            [
                {
                    translate: "0px 0px",

                    scale: "1",

                    filter: "none"
                },

                {
                    translate: "0px -8px",

                    scale: allowScale ? "1.05" : "1",

                    filter:
                        "brightness(1.3) " +
                        "drop-shadow(0 0 10px var(--sorted))",

                    offset: 0.45
                },

                {
                    translate: "0px 0px",

                    scale: "1",

                    filter: "none"
                }
            ],

            {
                duration: duration,

                delay: index * stagger,

                easing:
                    "cubic-bezier(.22, 1, .36, 1)",

                fill: "none"
            }
        );


        // Đồng bộ tốc độ mô phỏng
        animation.playbackRate = view.speed;


        // Lưu animation để có thể hủy
        view.completionAnimations.push(
            animation
        );


        // Xóa animation khỏi danh sách
        // khi đã hoàn thành
        const cleanup = () => {

            view.completionAnimations =
                view.completionAnimations.filter(
                    item => item !== animation
                );
        };

        animation.finished.then(
            cleanup,
            cleanup
        );
    };


    // ---------- CHẠY ANIMATION MẢNG CHÍNH ----------

    frame.slots.forEach((id, index) => {

        if (id == null) {

            return;
        }

        const bar = view.nodes[id];

        playWave(bar, index);
    });


    // ---------- CHẠY ANIMATION CÂY HEAP ----------

    if (view.algorithm === "heap" &&
        view.heapView) {

        frame.slots.forEach((id, index) => {

            if (id == null) {

                return;
            }

            const node = view.heapView.nodes[id];

            const body = node?.querySelector(
                ".heap-node-body"
            );

            playWave(body, index, true);
        });
    }
}

// ==================== ĐIỀU CHỈNH TỐC ĐỘ COMPLETION WAVE ====================

export function setCompletionSpeed(view, speed) {

    for (const animation of view.completionAnimations) {

        animation.updatePlaybackRate(speed);
    }
}
