-- Kích thước không bắt buộc: cho phép null
ALTER TABLE `products`
    MODIFY `lengthCm` DOUBLE NULL,
    MODIFY `widthCm` DOUBLE NULL,
    MODIFY `heightCm` DOUBLE NULL;
