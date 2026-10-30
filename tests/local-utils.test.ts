import { describe, it, expect } from 'vitest'
import mongoose from 'mongoose'
import { isLocalMongoUri, reviveBson } from '@/scripts/local/utils'

describe('isLocalMongoUri', () => {
  it.each([
    'mongodb://127.0.0.1:27017/divine-travel-local',
    'mongodb://localhost/db',
    'mongodb://user:pass@localhost:27018/db?authSource=admin',
  ])('treats %s as local', (uri) => {
    expect(isLocalMongoUri(uri)).toBe(true)
  })

  it.each([
    'mongodb+srv://user:pass@cluster0.abcd.mongodb.net/prod',
    'mongodb://db.example.com:27017/prod',
    'mongodb://localhost.evil.com/db',
    'not a uri',
  ])('treats %s as remote', (uri) => {
    expect(isLocalMongoUri(uri)).toBe(false)
  })
})

describe('reviveBson', () => {
  it('restores ObjectIds and dates from API JSON and drops virtuals', () => {
    const doc = reviveBson({
      _id: '6a2e772d94b45ff599a1b56d',
      id: '6a2e772d94b45ff599a1b56d',
      __v: 0,
      postId: '6a2e772d94b45ff599a1b56e',
      publishedAt: '2026-05-01T08:30:00.000Z',
      slug: 'not-an-id',
      publicId: 'web_images/blog/abc',
      images: [{ _id: '6a2e772d94b45ff599a1b56f', url: 'x.jpg' }],
    }) as Record<string, unknown>

    expect(doc._id).toBeInstanceOf(mongoose.Types.ObjectId)
    expect(doc.postId).toBeInstanceOf(mongoose.Types.ObjectId)
    expect(doc.publishedAt).toBeInstanceOf(Date)
    expect(doc.slug).toBe('not-an-id')
    expect(doc.publicId).toBe('web_images/blog/abc')
    expect('id' in doc).toBe(false)
    expect('__v' in doc).toBe(false)
    expect((doc.images as Record<string, unknown>[])[0]._id).toBeInstanceOf(mongoose.Types.ObjectId)
  })

  it('passes existing ObjectId and Date instances through untouched', () => {
    const id = new mongoose.Types.ObjectId()
    const when = new Date('2026-10-30T00:00:00Z')
    const doc = reviveBson({ _id: id, createdAt: when }) as Record<string, unknown>
    expect(doc._id).toBe(id)
    expect(doc.createdAt).toBe(when)
  })

  it('leaves 24-hex strings on ordinary fields as strings', () => {
    const doc = reviveBson({ title: '6a2e772d94b45ff599a1b56d' }) as Record<string, unknown>
    expect(doc.title).toBe('6a2e772d94b45ff599a1b56d')
  })
})
