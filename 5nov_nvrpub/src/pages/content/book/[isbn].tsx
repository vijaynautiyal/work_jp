import type { GetServerSideProps } from 'next'
import React from 'react'
import { NextPageWithLayout } from '@/interfaces/layout'
import { MainLayout } from '@/components/layout'
import Head from 'next/link'
import NextLink from 'next/link'
import path from 'path'
import fs from 'fs'
import { 
  Share2, Heart, Download, ChevronDown, ChevronUp, 
  User, GraduationCap, Search, Lock, LockOpen, X 
} from 'lucide-react'
import siteConfig from '@/config/site.config'

type Chapter = { id?: number; number?: number | null; title: string; slug?: string | null; chapterType?: string }
type Section = { title: string; chapters: Chapter[] }
type Book = {
  id?: number
  isbn?: string | null
  print_isbn?: string | null
  title: string
  author?: string | null
  coverImage?: string | null
  description?: string | null
  keywords?: string | null
  subjectcategoryId?: number | null
}

type Props = {
  isbn: string
  book: Book | null
  sections: Section[]
  bookPdfUrl: string | null
  videosCount?: number
  casesCount?: number
  reviewsCount?: number
}

const BookDetailPage: NextPageWithLayout<Props> = ({ isbn, book, sections, bookPdfUrl, videosCount = 0, casesCount = 0, reviewsCount = 0 }: Props) => {
  const cover = book?.coverImage || siteConfig.assets.defaultBookCover
  const title = book?.title || "Book Title"
  const author = book?.author || 'Unknown Author'

  const [activeTab, setActiveTab] = React.useState(0)
  const [searchQuery, setSearchQuery] = React.useState('')
  const [expandAll, setExpandAll] = React.useState(false)
  const [expanded, setExpanded] = React.useState<Record<number, boolean>>({})
  const [favorite, setFavorite] = React.useState<boolean>(false)
  const [referDialogOpen, setReferDialogOpen] = React.useState(false)
  const [librarianDialogOpen, setLibrarianDialogOpen] = React.useState(false)
  const [keywordsExpanded, setKeywordsExpanded] = React.useState(false)
  const [searchDialogOpen, setSearchDialogOpen] = React.useState(false)
  
  // Form states for Refer to Friend
  const [senderName, setSenderName] = React.useState('')
  const [senderEmail, setSenderEmail] = React.useState('')
  const [recipientName, setRecipientName] = React.useState('')
  const [recipientEmail, setRecipientEmail] = React.useState('')
  const [referSubject, setReferSubject] = React.useState('')
  const [referMessage, setReferMessage] = React.useState('')

  // Form states for Recommend to Librarian
  const [libTitle, setLibTitle] = React.useState('')
  const [libIsbn, setLibIsbn] = React.useState('')
  const [libReason, setLibReason] = React.useState('')
  const [librarianName, setLibrarianName] = React.useState('')
  const [librarianEmail, setLibrarianEmail] = React.useState('')
  const [yourName, setYourName] = React.useState('')
  const [yourEmail, setYourEmail] = React.useState('')
  const [company, setCompany] = React.useState('')
  const [department, setDepartment] = React.useState('')
  const [country, setCountry] = React.useState('')

  // User authentication state
  const [user, setUser] = React.useState<{ email?: string; isPremium?: boolean } | null>(null)
  const [isLocked, setIsLocked] = React.useState(true)

  // Check user authentication and premium status
  React.useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const userStr = window.localStorage.getItem('user')
      if (userStr) {
        const userData = JSON.parse(userStr)
        setUser(userData)
        const isSuperUser = userData.email === siteConfig.auth.superUserEmail
        setIsLocked(!isSuperUser)
      } else {
        setIsLocked(true)
      }
    } catch {
      setIsLocked(true)
    }
  }, [])

  const favStorageKey = `${siteConfig.auth.storageKeys.favourite}:${isbn}`

  React.useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const v = window.localStorage.getItem(favStorageKey)
      setFavorite(v === 'true')
    } catch {}
  }, [favStorageKey])

  const toggleFavorite = () => {
    setFavorite(prev => {
      const next = !prev
      try { if (typeof window !== 'undefined') window.localStorage.setItem(favStorageKey, String(next)) } catch {}
      return next
    })
  }

  const handleReferFriend = () => {
    setReferDialogOpen(true)
  }

  const handleCloseReferDialog = () => {
    setReferDialogOpen(false)
    setSenderName('')
    setSenderEmail('')
    setRecipientName('')
    setRecipientEmail('')
    setReferSubject('')
    setReferMessage('')
  }

  const handleSubmitRefer = () => {
    console.log('Refer form submitted:', {
      senderName, senderEmail, recipientName, recipientEmail, referSubject, referMessage,
    })
    handleCloseReferDialog()
  }

  const handleRecommendLibrarian = () => {
    setLibTitle(title)
    setLibIsbn(isbn)
    setLibrarianDialogOpen(true)
  }

  const handleCloseLibrarianDialog = () => {
    setLibrarianDialogOpen(false)
    setLibTitle('')
    setLibIsbn('')
    setLibReason('')
    setLibrarianName('')
    setLibrarianEmail('')
    setYourName('')
    setYourEmail('')
    setCompany('')
    setDepartment('')
    setCountry('')
  }

  const handleSubmitLibrarian = () => {
    console.log('Librarian recommendation submitted:', {
      libTitle, libIsbn, libReason, librarianName, librarianEmail, yourName, yourEmail, company, department, country,
    })
    handleCloseLibrarianDialog()
  }

  const handleSharePage = async () => {
    if (typeof window === 'undefined') return
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
        return
      }
    } catch {}
    try {
      await navigator.clipboard.writeText(url)
      window.alert('Page link copied to clipboard')
    } catch {}
  }

  const toggleExpandCollapse = () => setExpandAll(prev => !prev)
  const toggleSection = (idx: number) => setExpanded(prev => ({ ...prev, [idx]: !prev[idx] }))

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredSections = sections.map(sec => ({
    title: sec.title,
    chapters: normalizedQuery ? sec.chapters.filter(ch => ch.title.toLowerCase().includes(normalizedQuery)) : sec.chapters,
  }))

  // Compute search results
  const searchResults = React.useMemo(() => {
    if (!searchQuery.trim()) return []
    const lowerQuery = searchQuery.toLowerCase()
    const results: Array<Chapter & { isKeyword?: boolean }> = []
    
    sections.forEach(sec => {
      sec.chapters.forEach(ch => {
        if (ch.title.toLowerCase().includes(lowerQuery)) {
          results.push(ch)
        }
      })
    })
    
    if (book?.keywords) {
      const keywords = book.keywords.split(',').map(k => k.trim()).filter(Boolean)
      keywords.forEach(kw => {
        if (kw.toLowerCase().includes(lowerQuery)) {
          results.push({ 
            title: kw, 
            slug: null, 
            isKeyword: true 
          })
        }
      })
    }
    
    return results
  }, [searchQuery, sections, book])

  // Fallback sections if none parsed
  const displaySections: Section[] = (sections && sections.length > 0) ? sections : []

  const tabs = [
    { label: 'Table of Contents', count: null },
    { label: 'Videos', count: videosCount },
    { label: 'Cases', count: casesCount },
    { label: 'Reviews', count: reviewsCount },
  ]

  return (
    <>
      <Head>
        <title>{title} | Book</title>
      </Head>
      
      {/* Decorative top line */}
      <div className="flex justify-center mb-4">
        <div className="w-4/5 h-0.5 bg-gradient-to-r from-transparent via-[#3B82F6] to-transparent" />
      </div>

      <div className="container-custom py-8">
        {/* Book Header Section */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-8">
          {/* Book Cover */}
          <div className="md:col-span-3">
            <img 
              src={cover} 
              alt={title} 
              className="w-full rounded-lg shadow-lg hover-lift"
            />
          </div>

          {/* Book Info */}
          <div className="md:col-span-9 space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold text-[#0A2540]">{title}</h1>
            {author && <p className="text-lg text-[#64748B]">{author}</p>}
            
            {/* Badge and Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="badge-primary badge-outline">Book</span>
              <span className="text-sm text-[#64748B]">ISBN: {isbn}</span>
              <div className="h-4 w-px bg-[#E5E7EB]" />
              
              {/* Action Buttons */}
              <button
                onClick={handleReferFriend}
                className="btn-icon"
                title="Refer to Friend"
                aria-label="Refer to Friend"
              >
                <User size={18} />
              </button>
              <button
                onClick={handleRecommendLibrarian}
                className="btn-icon"
                title="Recommend to Librarian"
                aria-label="Recommend to Librarian"
              >
                <GraduationCap size={18} />
              </button>
              <button
                onClick={handleSharePage}
                className="btn-icon"
                title="Share This Page"
                aria-label="Share This Page"
              >
                <Share2 size={18} />
              </button>
              <button
                onClick={toggleFavorite}
                className="btn-icon"
                title={favorite ? 'Remove from favourites' : 'Add to favourites'}
                aria-label={favorite ? 'Remove from favourites' : 'Add to favourites'}
              >
                <Heart size={18} fill={favorite ? '#FF6B6B' : 'none'} color={favorite ? '#FF6B6B' : 'currentColor'} />
              </button>
            </div>

            {/* Description */}
            {book?.description && (
              <div className="mt-4">
                <p className="text-[#64748B] leading-relaxed">{book.description}</p>
              </div>
            )}

            {/* Keywords Accordion */}
            {book?.keywords && (
              <div className="mt-4">
                <button
                  onClick={() => setKeywordsExpanded(!keywordsExpanded)}
                  className="flex items-center gap-2 text-lg font-semibold text-[#0A2540]"
                >
                  Keywords
                  {keywordsExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
                {keywordsExpanded && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(book.keywords || '').split(',').map(k => k.trim()).filter(Boolean).map((kw, idx) => (
                      <span key={`kw-${idx}`} className="badge-primary badge-outline">
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Search Box */}
            <div className="mt-4">
              <button
                onClick={() => setSearchDialogOpen(true)}
                className="w-full md:w-auto flex items-center gap-2 px-4 py-3 border-2 border-[#E5E7EB] rounded-full hover:border-[#3B82F6] transition-colors cursor-pointer"
              >
                <Search size={18} className="text-[#94A3B8]" />
                <span className="text-sm text-[#94A3B8]">Search within {title}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="tabs-container">
            {tabs.map((tab, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab(idx)}
                className={`tab-button ${activeTab === idx ? 'active' : ''}`}
              >
                {tab.label}{tab.count !== null && ` (${tab.count})`}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 0 && (
          <div>
            {/* Actions Row */}
            <div className="flex flex-wrap gap-4 mb-6">
              <button onClick={toggleExpandCollapse} className="btn-outline-primary">
                {expandAll ? 'Collapse All' : 'Expand All'}
              </button>
              {bookPdfUrl && (
                <a href={bookPdfUrl} className="btn-gradient-primary" download>
                  <Download size={18} />
                  Download PDF
                </a>
              )}
            </div>

            {/* Sections & Chapters */}
            <div className="space-y-4">
              {filteredSections.map((sec, sIdx) => (
                <div key={sIdx} className="card-modern">
                  <button
                    onClick={() => toggleSection(sIdx)}
                    className="w-full flex items-center justify-between text-left"
                  >
                    <h3 className="text-xl font-semibold text-[#0A2540]">{sec.title}</h3>
                    {(expandAll || !!expanded[sIdx]) ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </button>
                  
                  {(expandAll || !!expanded[sIdx]) && (
                    <div className="mt-4 space-y-2">
                      {sec.chapters.map((ch, idx) => {
                        const shouldShowLock = isLocked && (
                          (ch.number != null && ch.number >= 2) || 
                          ch.chapterType === 'appendix'
                        )
                        const shouldShowUnlock = !shouldShowLock
                        
                        return (
                          <div key={`${sec.title}-${idx}`} className="flex items-center gap-3 p-2 hover:bg-[#F0F9FF] rounded-lg transition-colors">
                            {ch.slug ? (
                              <NextLink href={ch.slug} className="flex-1 text-[#334155] hover:text-[#FF6B6B] transition-colors">
                                {ch.number != null ? `Chapter ${ch.number}: ` : ''}{ch.title}
                              </NextLink>
                            ) : (
                              <span className="flex-1 text-[#334155]">
                                {ch.number != null ? `Chapter ${ch.number}: ` : ''}{ch.title}
                              </span>
                            )}
                            {shouldShowLock && (
                              <Lock size={16} className="text-[#94A3B8]" title="Premium content - Login required" />
                            )}
                            {shouldShowUnlock && (
                              <LockOpen size={16} className="text-[#10B981]" title="Unlocked content" />
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 1 && (
          <div className="card-modern text-center py-12">
            <p className="text-[#64748B]">Videos coming soon</p>
          </div>
        )}
        {activeTab === 2 && (
          <div className="card-modern text-center py-12">
            <p className="text-[#64748B]">Cases coming soon</p>
          </div>
        )}
        {activeTab === 3 && (
          <div className="card-modern text-center py-12">
            <p className="text-[#64748B]">Reviews coming soon</p>
          </div>
        )}
      </div>

      {/* Refer to Friend Dialog */}
      {referDialogOpen && (
        <div className="modal-overlay" onClick={handleCloseReferDialog}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-[#E5E7EB]">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-[#0A2540]">Refer to Friend</h2>
                <button onClick={handleCloseReferDialog} className="btn-icon">
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Sender's Name <span className="text-[#FF6B6B]">*</span>
                  </label>
                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="search-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Sender's Email <span className="text-[#FF6B6B]">*</span>
                  </label>
                  <input
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    className="search-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Recipient's Name <span className="text-[#FF6B6B]">*</span>
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="search-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Recipient's Email <span className="text-[#FF6B6B]">*</span>
                  </label>
                  <input
                    type="email"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    className="search-input"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Subject <span className="text-[#FF6B6B]">*</span>
                  </label>
                  <input
                    type="text"
                    value={referSubject}
                    onChange={(e) => setReferSubject(e.target.value)}
                    className="search-input"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Message <span className="text-[#FF6B6B]">*</span>
                  </label>
                  <textarea
                    value={referMessage}
                    onChange={(e) => setReferMessage(e.target.value)}
                    className="search-input"
                    rows={4}
                    required
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-[#E5E7EB] flex justify-end gap-3">
              <button onClick={handleCloseReferDialog} className="btn-outline-primary">
                Cancel
              </button>
              <button onClick={handleSubmitRefer} className="btn-gradient-primary">
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Recommend to Librarian Dialog */}
      {librarianDialogOpen && (
        <div className="modal-overlay" onClick={handleCloseLibrarianDialog}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-[#E5E7EB]">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-[#0A2540]">Recommend To Librarian</h2>
                <button onClick={handleCloseLibrarianDialog} className="btn-icon">
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Title <span className="text-[#FF6B6B]">*</span>
                  </label>
                  <input type="text" value={libTitle} onChange={(e) => setLibTitle(e.target.value)} className="search-input" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    ISBN <span className="text-[#FF6B6B]">*</span>
                  </label>
                  <input type="text" value={libIsbn} onChange={(e) => setLibIsbn(e.target.value)} className="search-input" required />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Reason <span className="text-[#FF6B6B]">*</span>
                  </label>
                  <textarea value={libReason} onChange={(e) => setLibReason(e.target.value)} className="search-input" rows={3} maxLength={1000} required />
                </div>
                <div className="md:col-span-2">
                  <h3 className="text-lg font-semibold text-[#0A2540] mb-4">Librarian's Details</h3>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Name <span className="text-[#FF6B6B]">*</span>
                  </label>
                  <input type="text" value={librarianName} onChange={(e) => setLibrarianName(e.target.value)} className="search-input" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Email <span className="text-[#FF6B6B]">*</span>
                  </label>
                  <input type="email" value={librarianEmail} onChange={(e) => setLibrarianEmail(e.target.value)} className="search-input" required />
                </div>
                <div className="md:col-span-2">
                  <h3 className="text-lg font-semibold text-[#0A2540] mb-4">Your Personal Details</h3>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Name <span className="text-[#FF6B6B]">*</span>
                  </label>
                  <input type="text" value={yourName} onChange={(e) => setYourName(e.target.value)} className="search-input" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Company/Organisation
                  </label>
                  <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} className="search-input" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Email <span className="text-[#FF6B6B]">*</span>
                  </label>
                  <input type="email" value={yourEmail} onChange={(e) => setYourEmail(e.target.value)} className="search-input" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Department
                  </label>
                  <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} className="search-input" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0A2540] mb-2">
                    Country
                  </label>
                  <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} className="search-input" />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-[#E5E7EB] flex justify-end gap-3">
              <button onClick={handleCloseLibrarianDialog} className="btn-outline-primary">
                Cancel
              </button>
              <button onClick={handleSubmitLibrarian} className="btn-gradient-primary">
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search Dialog */}
      {searchDialogOpen && (
        <div className="modal-overlay" onClick={() => { setSearchDialogOpen(false); setSearchQuery('') }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-[#E5E7EB]">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-[#0A2540]">Search within {title}</h2>
                <button onClick={() => { setSearchDialogOpen(false); setSearchQuery('') }} className="btn-icon">
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="p-6">
              <input
                type="text"
                placeholder="Search chapters..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
                autoFocus
              />
              {searchQuery.trim() && (
                <div className="mt-4 space-y-2">
                  {searchResults.length > 0 ? (
                    searchResults.map((ch, idx) => {
                      const isKeyword = (ch as any).isKeyword
                      return (
                        <div
                          key={idx}
                          className={`p-3 rounded-lg ${!isKeyword ? 'hover:bg-[#F0F9FF] cursor-pointer' : ''}`}
                          {...(!isKeyword && ch.slug ? { onClick: () => window.location.href = ch.slug as string } : {})}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[#334155]">
                              {ch.number != null ? `Chapter ${ch.number}: ` : ''}{ch.title}
                            </span>
                            {isKeyword && <span className="badge-primary badge-outline">Keyword</span>}
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <p className="text-[#64748B] text-center py-8">No results found for "{searchQuery}"</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const { isbn } = ctx.query
  const isbnStr = String(isbn || '')

  try {
    const bookDir = path.join(process.cwd(), 'public', 'books', isbnStr)
    const metadataPath = path.join(bookDir, 'metadata.json')

    if (!fs.existsSync(metadataPath)) {
      return { props: { isbn: isbnStr, book: null, sections: [], bookPdfUrl: null, videosCount: 0, casesCount: 0, reviewsCount: 0 } }
    }

    const metadataContent = fs.readFileSync(metadataPath, 'utf-8')
    const metadata = JSON.parse(metadataContent)

    const bookInfo = metadata.Book
    const chaptersData = metadata.Chapters || []

    let authorName = bookInfo['Book-Author-(Last-Name,-First-Name,-Middle-Name)'] || null
    if (authorName) {
      const firstName = bookInfo['Author-1-First-Name'] || ''
      const lastName = bookInfo['Author-1-Last-Name'] || ''
      if (firstName && lastName) {
        authorName = `${firstName} ${lastName}`
      }
    }

    const book: Book = {
      isbn: bookInfo['Print-ISBN'] || isbnStr,
      print_isbn: bookInfo['Print-ISBN'] || null,
      title: bookInfo['Book-Title'] || 'Untitled',
      author: authorName,
      coverImage: `/books/${isbnStr}/3D_Cover/${isbnStr}.png`,
      description: bookInfo['Book-Abstract'] || null,
      keywords: bookInfo['Book-Keywords'] || null,
    }

    const chapters: Chapter[] = []
    
    const sortedChapters = [...chaptersData].sort((a, b) => {
      const seqA = parseInt(a['Chapter-Sequence']) || 0
      const seqB = parseInt(b['Chapter-Sequence']) || 0
      return seqA - seqB
    })

    sortedChapters.forEach((chapterData) => {
      const chapterNo = chapterData['Chapter-No'] || ''
      const chapterTitle = chapterData['Chapter-Title'] || 'Untitled'
      const chapterFileName = chapterData['Chapter-File-Name'] || ''
      const chapterSequence = parseInt(chapterData['Chapter-Sequence']) || 0
      
      if (!chapterFileName) return
      
      let slug: string | null = null
      let chapterType = 'chapter'
      
      if (chapterNo === 'Prelims') {
        slug = `/books/${isbnStr}/preliminary/prelims.html`
        chapterType = 'prelims'
      } else if (chapterNo === 'Index') {
        slug = `/books/${isbnStr}/index/${chapterFileName}.html`
        chapterType = 'index'
      } else if (chapterNo.startsWith('Appendix')) {
        slug = `/books/${isbnStr}/chapter/${chapterFileName}.html`
        chapterType = 'appendix'
      } else if (chapterNo.startsWith('Chapter')) {
        slug = `/books/${isbnStr}/chapter/${chapterFileName}.html`
        chapterType = 'chapter'
      }

      let chapterNumber: number | null = null
      if (chapterNo.startsWith('Chapter-')) {
        const numMatch = chapterNo.match(/Chapter-(\d+)/)
        if (numMatch) {
          chapterNumber = parseInt(numMatch[1])
        }
      }

      chapters.push({
        number: chapterNumber,
        title: chapterTitle,
        slug: slug,
        id: chapterSequence,
        chapterType: chapterType,
      } as any)
    })

    const prelims = chapters.filter((ch: any) => ch.chapterType === 'prelims')
    const index = chapters.filter((ch: any) => ch.chapterType === 'index')
    const appendices = chapters.filter((ch: any) => ch.chapterType === 'appendix')
    const mainChapters = chapters.filter((ch: any) => ch.chapterType === 'chapter' && ch.number != null)

    const sections: Section[] = []
    if (prelims.length) sections.push({ title: 'Prelims', chapters: prelims })
    if (index.length) sections.push({ title: 'Index', chapters: index })
    if (mainChapters.length) sections.push({ title: 'Chapters', chapters: mainChapters })
    if (appendices.length) sections.push({ title: 'Appendices', chapters: appendices })

    let bookPdfUrl: string | null = null
    try {
      const isbnPdfFs = path.join(bookDir, `${isbnStr}.pdf`)
      const bookPdfFs = path.join(bookDir, 'book.pdf')
      if (fs.existsSync(isbnPdfFs)) {
        bookPdfUrl = `/books/${isbnStr}/${isbnStr}.pdf`
      } else if (fs.existsSync(bookPdfFs)) {
        bookPdfUrl = `/books/${isbnStr}/book.pdf`
      }
    } catch {}

    return { props: { isbn: isbnStr, book, sections, bookPdfUrl, videosCount: 0, casesCount: 0, reviewsCount: 0 } }
  } catch (e) {
    console.error('Error loading book metadata:', e)
    return { props: { isbn: isbnStr, book: null, sections: [], bookPdfUrl: null, videosCount: 0, casesCount: 0, reviewsCount: 0 } }
  }
}

BookDetailPage.getLayout = (page) => <MainLayout>{page}</MainLayout>

export default BookDetailPage
