// Friend 0 is Arif, 1 is Niloy and 2 is Samir.
export default function Student({
  friend = 0,
  graduate = false,
  cheer = false,
}: {
  friend?: number;
  graduate?: boolean;
  cheer?: boolean;
}) {
  const skin = ["#c57d56", "#945438", "#e8a473"][friend];
  const shirt = graduate
    ? "#162f41"
    : ["#108c80", "#dc9041", "#42739d"][friend];
  return (
    <g stroke="#122e3b" strokeWidth="3" strokeLinejoin="round">
      {!friend && (
        <rect x="-79" y="70" width="135" height="118" rx="29" fill="#df8639" />
      )}
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 28} 158)`}>
          <g>
            <path
              d="M-23 0H23L16 107H-16Z"
              fill={side === 1 ? "#29445c" : "#1a3249"}
            />
            <path d="M-17 99H16L36 114V123H-18Z" fill="#fef8eb" />
            <path d="M-17 117H34" />
          </g>
        </g>
      ))}
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 53} 89)`}>
          <g transform={cheer ? `rotate(${side * -142})` : undefined}>
            <path
              d={`M0 0l${side * 20} 80`}
              stroke={skin}
              strokeWidth="22"
              strokeLinecap="round"
            />
            <path
              d={`M0 0l${side * 11} 44`}
              stroke={shirt}
              strokeWidth="32"
              strokeLinecap="round"
            />
          </g>
        </g>
      ))}
      <path
        d="M-59 170L-65 94Q-64 69-26 55H26Q64 69 65 94L59 170Z"
        fill={shirt}
      />
      {!friend && (
        <>
          <path
            d="M-47 67Q-29 114-40 168M47 67Q29 114 40 168"
            fill="none"
            stroke="#163c45"
            strokeWidth="12"
          />
          <g opacity={graduate ? 1 : 0}>
            <path d="M-56 70L-83 210H83L56 70L0 104Z" fill="#17384c" />
            <path
              d="M-42 68L-8 112V203M42 68L8 112V203"
              fill="none"
              stroke="#e7b451"
              strokeWidth="10"
            />
          </g>
        </>
      )}
      <path d="M-26 34V62Q0 103 26 62V34" fill={skin} />
      <path
        d="M-26 58L0 84L26 58L45 65L0 115L-45 65Z"
        fill={graduate ? "#f2bd58" : "#f5faf9"}
      />
      <path
        d="M-54-12Q-72-18-64 8Q-60 21-49 18Q-40 51 0 55Q40 51 49 18Q66 20 66-2Q65-20 52-10L53-42L0-65L-55-42Z"
        fill={skin}
      />
      <path
        d={
          friend !== 2
            ? "M-54 1Q-67-22-56-43L-71-50Q-53-55-43-70L-50-78Q-25-73-8-89L-4-78Q44-89 54-49Q69-40 54 0L42-34Q8-19-19-31L-13-19L-41-35Z"
            : "M-54 0L-60-42Q-55-75-23-71L-30-83Q-9-76 9-81Q50-91 59-48L54 0L44-37L27-48Q6-29-36-35L-43-9Z"
        }
        fill="#142b3a"
      />
      {[-21, 21].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="1" rx="3" ry="5" fill="#102633" />
          <path
            d={`M${x - 7} -13q7-4 14 0`}
            fill="none"
            strokeLinecap="round"
          />
          {friend !== 1 && <circle cx={x} cy="1" r="17" fill="none" />}
        </g>
      ))}
      {friend !== 1 && <path d="M-4 1H4" />}
      <path d="M-10 29Q0 38 11 28" fill="none" strokeLinecap="round" />
    </g>
  );
}

export function Cap() {
  return (
    <g stroke="#122e3b" strokeWidth="3" strokeLinejoin="round">
      <path d="M-55-72V-46Q0-69 55-46V-72" fill="#173f52" />
      <path d="M-95-79L0-113L95-79L0-47Z" fill="#20475c" />
      <path d="M0-80L73-69V-23" stroke="#ffc557" fill="none" strokeWidth="5" />
      <path d="M73-30L66-9H80Z" fill="#ffc557" stroke="none" />
    </g>
  );
}
