
import { useEffect, useState } from 'react'
import {
  Routes,
  Route,
  NavLink,
  Link,
  useParams,
  useNavigate,
} from 'react-router-dom'
import './App.css'

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="logo">InkSpace.</Link>

      <div className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/new">Write a Post</NavLink>
        <NavLink to="/about">About</NavLink>
      </div>
    </nav>
  )
}


function Home({ posts, loading, error, retry }) {
  if (loading) {
    return <p className="message">Loading posts...</p>
  }

  if (error) {
    return (
      <div className="message">
        <p>{error}</p>
        <button onClick={retry}>Try Again</button>
      </div>
    )
  }

  if (posts.length === 0) {
    return (
      <div className="message">
        <h2>No posts yet</h2>
        <p>Be the first to share something!</p>
        <Link to="/new" className="button">Write a Post</Link>
      </div>
    )
  }

  return (
    <main className="container">
      <section className="hero">
        <p className="eyebrow">WELCOME TO INKSPACE</p>
        <h1>Ideas worth sharing.</h1>
        <p>Discover stories, thoughts, and ideas from our community.</p>
        <Link to="/new" className="button">Create a Post</Link>
      </section>

      <section className="posts-section">
        <h2>Latest Stories</h2>

        <div className="post-grid">
          {posts.map((post) => (
            <article className="post-card" key={post.id}>
              <span className="post-label">STORY</span>
              <h3>{post.title}</h3>
              <p>{post.body.slice(0, 120)}...</p>

              <Link to={`/posts/${post.id}`} className="read-more">
                Read More →
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

function PostDetails({ posts }) {
  const { id } = useParams()

  const post = posts.find((item) => String(item.id) === id)

  if (!post) {
    return (
      <main className="message">
        <h2>Post not found</h2>
        <Link to="/" className="read-more">Back to Home</Link>
      </main>
    )
  }

  return (
    <main className="detail-container">
      <Link to="/" className="back-link">← Back to posts</Link>

      <article className="detail-card">
        <span className="post-label">BLOG STORY</span>
        <h1>{post.title}</h1>
        <p className="author">
          By {post.author || `Reader ${post.userId || 'Community'}`}
        </p>
        <div className="article-body">{post.body}</div>
      </article>
    </main>
  )
}

function NewPost({ addPost }) {
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [body, setBody] = useState('')
  const [errors, setErrors] = useState({})

  function handleSubmit(e) {
    e.preventDefault()

    const newErrors = {}

    if (!title.trim()) {
      newErrors.title = 'Title is required.'
    } else if (title.trim().length < 5) {
      newErrors.title = 'Title must be at least 5 characters.'
    }

    if (!author.trim()) {
      newErrors.author = 'Author name is required.'
    }

    if (!body.trim()) {
      newErrors.body = 'Post content is required.'
    } else if (body.trim().length < 20) {
      newErrors.body = 'Content must be at least 20 characters.'
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) {
      return
    }

    const newPost = {
      id: Date.now(),
      title: title.trim(),
      author: author.trim(),
      body: body.trim(),
    }

    addPost(newPost)
    navigate('/')
  }

  return (
    <main className="form-container">
      <div className="form-heading">
        <p className="eyebrow">SHARE YOUR THOUGHTS</p>
        <h1>Write a new story</h1>
        <p>Every great idea deserves to be shared.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="title">Post Title</label>
          <input
            id="title"
            type="text"
            placeholder="Enter your post title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          {errors.title && <p className="error">{errors.title}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="author">Author Name</label>
          <input
            id="author"
            type="text"
            placeholder="Enter your name"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
          {errors.author && <p className="error">{errors.author}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="body">Post Content</label>
          <textarea
            id="body"
            rows="8"
            placeholder="Write your story here..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          {errors.body && <p className="error">{errors.body}</p>}
        </div>

        <button type="submit" className="button submit-button">
          Publish Post
        </button>
      </form>
    </main>
  )
}

function About() {
  return (
    <main className="about-container">
      <p className="eyebrow">OUR STORY</p>
      <h1>About InkSpace</h1>
      <p>
        InkSpace is a place where people can share their thoughts,
        experiences, knowledge, and creativity.
      </p>
      <p>
        Our goal is to create a community where every voice matters
        and every story has a place.
      </p>
      <Link to="/" className="button">Explore Stories</Link>
    </main>
  )
}


function NotFound() {
  return (
    <main className="message">
      <h1>404 - Page Not Found</h1>
      <p>Sorry, the page you are looking for does not exist.</p>
      <Link to="/" className="button">Go Home</Link>
    </main>
  )
}



function App() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let ignore = false

    async function loadPosts() {
      try {
        const response = await fetch(
          'https://dummyjson.com/posts?limit=30'
        )

        if (!response.ok) {
          throw new Error('Failed to load posts. Please try again.')
        }

        const data = await response.json()

        if (!ignore) {
          setPosts(data.posts)
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Something went wrong.')
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    loadPosts()

    return () => {
      ignore = true
    }
  }, [retryCount])

  function retryFetch() {
    setLoading(true)
    setError('')
    setRetryCount((count) => count + 1)
  }

  function addPost(newPost) {
    setPosts((currentPosts) => [newPost, ...currentPosts])
  }

  return (
    <>
      <Navbar />

      <Routes>
        <Route
          path="/"
          element={
            <Home
              posts={posts}
              loading={loading}
              error={error}
              retry={retryFetch}
            />
          }
        />

        <Route
          path="/posts/:id"
          element={<PostDetails posts={posts} />}
        />

        <Route
          path="/new"
          element={<NewPost addPost={addPost} />}
        />

        <Route path="/about" element={<About />} />

        <Route path="*" element={<NotFound />} />
      </Routes>

      <footer className="footer">
        <p>© 2026 InkSpace. Share your ideas with the world.</p>
      </footer>
    </>
  )
}

export default App
