import React from 'react';
import { parseChemicalTokens } from '../utils/chemistryLogic';

interface ChemTextProps {
  text: string;
  className?: string;
}

export const ChemText: React.FC<ChemTextProps> = ({ text, className }) => {
  const tokens = parseChemicalTokens(text);

  return (
    <span className={className}>
      {tokens.map((token, idx) => {
        if (token.type === 'sub') {
          return (
            <sub key={idx} className="text-[0.75em] leading-none align-baseline relative -bottom-[0.2em]">
              {token.value}
            </sub>
          );
        }
        if (token.type === 'sup') {
          return (
            <sup key={idx} className="text-[0.75em] leading-none align-baseline relative -top-[0.35em]">
              {token.value}
            </sup>
          );
        }
        return <React.Fragment key={idx}>{token.value}</React.Fragment>;
      })}
    </span>
  );
};
