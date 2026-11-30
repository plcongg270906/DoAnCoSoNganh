// ==================== XÂY DỰNG CÁC FRAME ====================

export function buildFrames(result) {

    const original = result.original;
    const algorithm = result.algorithm;
    const frames = [];

    const n = original.length;

    // Mỗi phần tử có ID là vị trí ban đầu
    // Ví dụ: [5, 2, 4, 1] có các ID [0, 1, 2, 3]
    let slots = Array.from(
        { length: n },
        (_, index) => index
    );

    // ID của key trong Insertion Sort
    let heldId = null;

    // ID các phần tử được đưa vào buffer
    let bufferIds = [];


    // Bổ sung trạng thái ban đầu
    frames.push({

        step: {
            type: "initial",
            array: [...original],
            indices: [],
            sortedIndices: [],
            keyValue: null,
            holeIndex: null,
            mergeRange: [],
            mergeBuffer: null,
            pivotIndex: null,
            partitionRange: [],
            heapSize: algorithm === "heap"
                ? n
                : null,
            description: "Mảng ban đầu. Sẵn sàng mô phỏng."
        },

        slots: [...slots]
    });


    // Duyệt các bước do Backend trả về
    for (const step of result.steps) {

        const indices = step.indices ?? [];

        const [a, b] = indices;

        // Trạng thái vị trí tạm thời khi sao chép
        let frameSlots = null;

        // ---------- Hoán đổi phần tử ----------

        if (step.type === "swap") {

            [slots[a], slots[b]] =
                [slots[b], slots[a]];
        }


        // ---------- Insertion Sort ----------

        if (algorithm === "insertion") {

            // Giữ tạm phần tử key
            if (step.type === "select") {

                heldId = slots[step.holeIndex];

                slots[step.holeIndex] = null;
            }

            // Dịch chuyển phần tử sang ô trống
            if (step.type === "move") {

                slots[b] = slots[a];

                slots[a] = null;
            }

            // Chèn key vào đúng vị trí
            if (step.type === "insert") {

                slots[a] = heldId;

                heldId = null;
            }
        }


        // ---------- Merge Sort ----------

        if (algorithm === "merge") {

            // Bắt đầu một phạm vi xử lý mới
            if (step.type === "split") {

                bufferIds = [];
            }

            // Đưa ID tương ứng vào mảng phụ
            if (step.type === "move") {

                // Buffer có một phần tử nghĩa là
                // đang bắt đầu một lần trộn mới
                if (step.mergeBuffer?.length === 1) {

                    bufferIds = [];
                }

                bufferIds.push(slots[a]);
            }

            // ---------- Sao chép từng phần tử ----------

            if (step.type === "copy") {

                const [left] = step.mergeRange;

                // Vị trí đang được sao chép
                const target = step.indices[0];

                // Sao chép trạng thái ID trước khi trộn
                frameSlots = [...slots];

                // Các ID đã được sao chép
                const copiedIds = new Set();


                // Cập nhật những vị trí đã sao chép
                for (let pos = left; pos <= target; pos++) {

                    const id = bufferIds[pos - left];

                    frameSlots[pos] = id;

                    copiedIds.add(id);
                }


                // Xử lý những ID xuất hiện trùng lặp
                for (let pos = 0; pos < n; pos++) {

                    // Bỏ qua những vị trí đã sao chép
                    if (pos >= left && pos <= target) {

                        continue;
                    }

                    // Sử dụng ID tạm nếu phần tử gốc
                    // đã được sao chép đến vị trí khác
                    if (copiedIds.has(frameSlots[pos])) {

                        frameSlots[pos] = n + pos;
                    }
                }
            }

            // Sao chép thứ tự ID từ buffer
            // về đoạn mảng chính
            if (step.type === "merge") {

                const [left, mid, right] =
                    step.mergeRange;

                slots.splice(
                    left,
                    right - left + 1,
                    ...bufferIds
                );

                bufferIds = [];
            }
        }


        // Lưu trạng thái vị trí của các phần tử
        frames.push({

            step: step,

            // Ưu tiên trạng thái sao chép tạm thời
            slots: frameSlots ?? [...slots]
        });
    }

    return frames;
}
