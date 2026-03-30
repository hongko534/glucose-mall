import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-8 sm:grid-cols-3">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="text-lg font-bold text-emerald-600"
            >
              GlucoMall
            </Link>
            <p className="mt-2 text-sm text-muted-foreground">
              CGM 사용자를 위한 근거 기반 건강 제품 몰
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-3 text-sm font-semibold">카테고리</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/#supplements" className="hover:text-emerald-600">
                  건강기능식품
                </Link>
              </li>
              <li>
                <Link href="/#devices" className="hover:text-emerald-600">
                  건강 기기
                </Link>
              </li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="mb-3 text-sm font-semibold">안내</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>건강기능식품은 의약품이 아닙니다.</li>
              <li>구매 전 전문의와 상담하세요.</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t pt-4 text-center text-xs text-muted-foreground">
          &copy; 2026 GlucoMall. 본 사이트의 정보는 참고용이며, 의학적 조언을 대체하지 않습니다.
        </div>
      </div>
    </footer>
  );
}
