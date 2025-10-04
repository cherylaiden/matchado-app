import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  // Since we've removed authentication functionality, no need for session management
  return NextResponse.next({
    request,
  })
}
