-- Thêm số lượng tồn và đơn giá (đồng) cho sản phẩm
ALTER TABLE `products`
    ADD COLUMN `quantity` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `price` INTEGER NOT NULL DEFAULT 0;
