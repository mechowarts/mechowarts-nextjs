// The same campus at dusk in year two and on graduation day in year four.
export default function Campus({
  className,
  windows,
}: {
  className: string;
  windows?: string;
}) {
  const view = {
    viewBox: "0 0 1440 500",
    preserveAspectRatio: "xMidYMax slice",
    "aria-hidden": true,
  } as const;
  return (
    <>
      <svg className={className} {...view}>
        <path
          d="M0 230Q180 120 380 190T760 150T1120 180T1440 130V500H0Z"
          fill="#c5e6dc"
        />
        <g fill="#6fb3a6">
          <path d="M90 330V212H250V178H330V212H470V330Z" />
          <path d="M560 330V190H680V150H800V190H930V330Z" />
          <path d="M1010 330V220H1180V190H1250V220H1400V330Z" />
        </g>
        <path
          d="M0 330Q30 262 70 300Q104 236 148 298Q176 270 196 326H420Q452 254 500 296Q540 246 580 326H900Q936 250 986 292Q1022 238 1066 326H1290Q1330 252 1372 296Q1410 262 1440 300V360H0Z"
          fill="#4f9d8c"
        />
        <path d="M0 332Q360 296 720 322T1440 316V500H0Z" fill="#a9d8c4" />
        <path
          d="M640 500Q700 400 690 322H730Q760 400 900 500Z"
          fill="#e6dcc0"
        />
      </svg>
      {windows && (
        <svg className={windows} {...view}>
          <path
            d="M118 242h16m24 0h16m100 0h16m80 0h16M588 220h16m24 0h16m68-34h16m28 0h16m66 34h16M1040 250h16m30 0h16m106-28h16m90 28h16M612 262h16m140 0h16m88 0h16"
            stroke="#ffd874"
            strokeWidth="16"
          />
        </svg>
      )}
    </>
  );
}
