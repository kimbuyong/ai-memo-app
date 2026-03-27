import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          페이지를 찾을 수 없습니다
        </h1>
        <p className="text-gray-600 mb-4">요청한 주소가 존재하지 않습니다.</p>
        <Link
          href="/"
          className="text-blue-600 hover:text-blue-800 hover:underline"
        >
          홈으로 돌아가기
        </Link>
      </div>
    </div>
  )
}
