import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getUserModel } from '@/lib/models/User';
import bcrypt from 'bcryptjs';
import { signToken, setAuthCookie } from '@/lib/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  try {
    const { username, password, name, email } = await request.json();

    if (!username?.trim() || !password) {
      return NextResponse.json({ error: 'Username and password required' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    if (email && !EMAIL_RE.test(email.trim())) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    const normalizedUsername = username.trim().toLowerCase();

    const conn = await connectToDatabase('papa-web2');
    const User = getUserModel(conn);

    const existing = await User.findOne({ username: normalizedUsername });
    if (existing) {
      return NextResponse.json({ error: 'Username already taken' }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: normalizedUsername,
      password: hashed,
      name: name?.trim() || normalizedUsername,
      email: email?.trim().toLowerCase() || undefined,
    });

    const token = signToken({
      id: user._id.toString(),
      username: user.username,
      name: user.name,
    });

    const response = NextResponse.json({
      success: true,
      user: { username: user.username, name: user.name },
    });

    setAuthCookie(response, token);
    return response;
  } catch (err) {
    console.error('Signup error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
