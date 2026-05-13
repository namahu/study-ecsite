'use client';

import type { UIVariant } from '@/lib/shopify/products';

interface VariantSelectorProps {
  variants: UIVariant[];
  selectedVariantId: string | null;
  onSelectVariant: (variantId: string) => void;
}

/**
 * バリエーション選択コンポーネント
 * - 複数のオプション（サイズ、色など）をボタングループで表示
 * - 選択状態を管理
 */
export function VariantSelector({
  variants,
  selectedVariantId,
  onSelectVariant,
}: VariantSelectorProps) {
  const selectedVariant =
    variants.find((variant) => variant.id === selectedVariantId) ?? variants[0];

  const selectedOptions = new Map(
    selectedVariant?.selectedOptions.map((option) => [
      option.name,
      option.value,
    ]) ?? [],
  );

  // バリエーションからオプション値を抽出
  // 例：selectedOptions = [{ name: 'Size', value: 'L' }]
  const optionNames = Array.from(
    new Set(
      variants
        .flatMap((v) => v.selectedOptions)
        .map((opt) => opt.name),
    ),
  );

  return (
    <div className="space-y-6">
      {optionNames.map((optionName) => {
        // このオプションの全ての値を取得
        const optionValues = Array.from(
          new Set(
            variants
              .flatMap((v) => v.selectedOptions)
              .filter((opt) => opt.name === optionName)
              .map((opt) => opt.value),
          ),
        );

        return (
          <div key={optionName}>
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              {optionName}
            </label>
            <div className="flex flex-wrap gap-2">
              {optionValues.map((value) => {
                const nextSelection = new Map(selectedOptions);
                nextSelection.set(optionName, value);

                const variant = variants.find((candidateVariant) =>
                  candidateVariant.selectedOptions.every(
                    (option) =>
                      nextSelection.get(option.name) === option.value,
                  ),
                );

                const isSelected = selectedOptions.get(optionName) === value;

                return (
                  <button
                    key={value}
                    onClick={() => {
                      if (variant) {
                        onSelectVariant(variant.id);
                      }
                    }}
                    disabled={!variant || !variant.availableForSale}
                    className={`rounded-lg border-2 px-4 py-2 font-medium transition-colors ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 text-blue-600'
                        : 'border-gray-200 bg-white text-gray-900 hover:border-gray-400'
                    } ${
                      variant && !variant.availableForSale
                        ? 'cursor-not-allowed opacity-50'
                        : 'cursor-pointer'
                    }`}
                    aria-pressed={isSelected}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
