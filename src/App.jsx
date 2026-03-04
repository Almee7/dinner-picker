import { useState, useEffect } from 'react'
import './App.css'

// 食材翻译映射（英译中，用于显示）
const ingredientMap = {
  'chicken': '鸡肉', 'beef': '牛肉', 'pork': '猪肉', 'egg': '鸡蛋',
  'salt': '盐', 'sugar': '糖', 'oil': '油', 'garlic': '大蒜',
  'onion': '洋葱', 'tomato': '番茄', 'potato': '土豆', 'carrot': '胡萝卜',
  'mushroom': '蘑菇', 'ginger': '姜', 'pepper': '胡椒', 'flour': '面粉',
  'butter': '黄油', 'milk': '牛奶', 'cream': '奶油', 'cheese': '奶酪'
}

const categoryMapEn = { 'Beef': '牛肉类', 'Chicken': '鸡肉类', 'Dessert': '甜点', 'Seafood': '海鲜' }
const areaMapEn = { 'American': '美式', 'Chinese': '中式', 'Japanese': '日式', 'Italian': '意式' }

const translateIngredient = (text) => {
  if (!text) return text
  let result = text
  for (const [en, zh] of Object.entries(ingredientMap)) {
    result = result.replace(new RegExp(en, 'gi'), zh)
  }
  return result
}

// 实时翻译：中文 → 英文（通过翻译 API）
const translateToEnglish = async (query) => {
  const text = query.trim()
  if (!/[\u4e00-\u9fa5]/.test(text)) return text
  
  try {
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=zh|en`
    )
    const data = await response.json()
    if (data.responseStatus === 200 && data.responseData?.translatedText) {
      return data.responseData.translatedText
    }
  } catch {}
  return text
}

// 打开小红书搜索
const openXiaohongshu = (keyword) => {
  const searchWord = keyword?.trim() || '家常菜做法'
  window.open(`https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(searchWord)}&type=54`, '_blank')
}

function App() {
  const [dishes, setDishes] = useState(() => {
    const saved = localStorage.getItem('myDishes')
    return saved ? JSON.parse(saved) : []
  })
  const [newDish, setNewDish] = useState({ name: '', category: '' })
  const [filterCategory, setFilterCategory] = useState('')
  const [apiResults, setApiResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [apiSearchInput, setApiSearchInput] = useState('')
  const [translatedInstructions, setTranslatedInstructions] = useState('')
  const [translating, setTranslating] = useState(false)
  const [lastSearchQuery, setLastSearchQuery] = useState('')  // 记录上次搜索词
  
  const [isAdding, setIsAdding] = useState(false)
  const [showDrawModal, setShowDrawModal] = useState(false)
  const [drawPhase, setDrawPhase] = useState('')
  const [drawnDish, setDrawnDish] = useState(null)
  const [showDishList, setShowDishList] = useState(false)
  const [editingDish, setEditingDish] = useState(null)
  const [editForm, setEditForm] = useState({ name: '', category: '' })

  const categories = ['中餐', '西餐', '日料', '韩餐', '快餐', '甜点', '其他']

  useEffect(() => {
    localStorage.setItem('myDishes', JSON.stringify(dishes))
  }, [dishes])

  useEffect(() => {
    if (selectedRecipe?.strInstructions) {
      translateInstructions(selectedRecipe.strInstructions)
    } else {
      setTranslatedInstructions('')
    }
  }, [selectedRecipe])

  const translateInstructions = async (text) => {
    setTranslating(true)
    try {
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.substring(0, 500))}&langpair=en|zh`
      )
      const data = await response.json()
      setTranslatedInstructions(data.responseStatus === 200 ? data.responseData.translatedText : text)
    } catch {
      setTranslatedInstructions(text)
    }
    setTranslating(false)
  }

  const addDish = () => {
    if (!newDish.name.trim()) return
    setIsAdding(true)
    setTimeout(() => {
      setDishes([...dishes, {
        id: Date.now(),
        name: newDish.name.trim(),
        category: newDish.category || '其他'
      }])
      setNewDish({ name: '', category: '' })
      setIsAdding(false)
    }, 600)
  }

  const deleteDish = (id) => setDishes(dishes.filter(d => d.id !== id))

  const startEdit = (dish) => {
    setEditingDish(dish.id)
    setEditForm({ name: dish.name, category: dish.category })
  }

  const saveEdit = (id) => {
    if (!editForm.name.trim()) return
    setDishes(dishes.map(d => d.id === id ? { ...d, name: editForm.name.trim(), category: editForm.category } : d))
    setEditingDish(null)
  }

  const cancelEdit = () => setEditingDish(null)

  const getDrawableDishes = () => {
    if (!filterCategory) return dishes
    return dishes.filter(d => d.category === filterCategory)
  }

  const getCategoryCount = (cat) => dishes.filter(d => d.category === cat).length

  const startDraw = () => {
    const drawable = getDrawableDishes()
    if (drawable.length === 0) {
      alert(filterCategory ? `${filterCategory}类别中没有菜品！` : '请先添加一些菜品！')
      return
    }
    setShowDrawModal(true)
    setDrawPhase('shaking')
    setDrawnDish(null)
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * drawable.length)
      setDrawnDish(drawable[randomIndex])
      setDrawPhase('opening')
      setTimeout(() => setDrawPhase('result'), 800)
    }, 2000)
  }

  const closeDrawModal = () => {
    setShowDrawModal(false)
    setDrawPhase('')
    setDrawnDish(null)
  }

  const searchMealDB = async (query) => {
    if (!query.trim()) return
    setSelectedRecipe(null)
    setLastSearchQuery(query.trim())  // 记录搜索词
    setLoading(true)
    try {
      const englishQuery = await translateToEnglish(query)
      const response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(englishQuery)}`
      )
      const data = await response.json()
      setApiResults(data.meals || [])
    } catch {
      setApiResults([])
    }
    setLoading(false)
  }

  const searchByCategory = async (category) => {
    setSelectedRecipe(null)
    setLastSearchQuery('')  // 类别搜索清空搜索词
    setLoading(true)
    try {
      let url
      if (category === '甜点') {
        url = 'https://www.themealdb.com/api/json/v1/1/filter.php?c=Dessert'
      } else {
        const areaMap = { '中餐': 'Chinese', '西餐': 'American', '日料': 'Japanese' }
        url = `https://www.themealdb.com/api/json/v1/1/filter.php?a=${areaMap[category] || 'American'}`
      }
      const response = await fetch(url)
      const data = await response.json()
      setApiResults(data.meals || [])
    } catch {
      setApiResults([])
    }
    setLoading(false)
  }

  const getRecipeDetail = async (mealId) => {
    setLoading(true)
    try {
      const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`)
      const data = await response.json()
      if (data.meals?.[0]) setSelectedRecipe(data.meals[0])
    } catch {}
    setLoading(false)
  }

  const getRandomMeal = async () => {
    setLoading(true)
    setLastSearchQuery('')
    try {
      const response = await fetch('https://www.themealdb.com/api/json/v1/1/random.php')
      const data = await response.json()
      if (data.meals?.[0]) setSelectedRecipe(data.meals[0])
    } catch {}
    setLoading(false)
  }

  const getIngredients = (meal) => {
    const ingredients = []
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}`]
      const measure = meal[`strMeasure${i}`]
      if (ingredient?.trim()) {
        const original = `${measure || ''} ${ingredient}`.trim()
        ingredients.push({ original, translated: translateIngredient(original) })
      }
    }
    return ingredients
  }

  return (
    <div className="app">
      <header className="header">
        <h1>🍽️ 晚餐选择器</h1>
        <p>不知道吃什么？让命运来决定！</p>
      </header>

      <div className="main-container">
        {/* 左侧：抽奖箱 */}
        <div className="section lottery-section">
          <h2>📦 神秘菜单箱</h2>
          
          <div className="add-form">
            <input
              type="text"
              placeholder="写下一道菜..."
              value={newDish.name}
              onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && addDish()}
              disabled={isAdding}
            />
            <select
              value={newDish.category}
              onChange={(e) => setNewDish({ ...newDish, category: e.target.value })}
              disabled={isAdding}
            >
              <option value="">标签</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <button className={`btn-add ${isAdding ? 'adding' : ''}`} onClick={addDish} disabled={isAdding || !newDish.name.trim()}>
              {isAdding ? '📨' : '✉️ 投入'}
            </button>
          </div>

          <div className="box-container">
            <div className="lottery-box">
              <div className="box-lid"></div>
              <div className="box-body">
                <span className="box-emoji">🎁</span>
                <span className="box-count">{dishes.length} 道菜</span>
              </div>
            </div>
            <div className="category-badges">
              {categories.map(cat => {
                const count = getCategoryCount(cat)
                return count > 0 ? <span key={cat} className="badge">{cat} {count}</span> : null
              })}
            </div>
          </div>

          <div className="draw-area">
            <div className="filter-select">
              <span>从</span>
              <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                <option value="">全部</option>
                {categories.map(cat => (
                  <option key={cat} value={cat} disabled={getCategoryCount(cat) === 0}>
                    {cat} ({getCategoryCount(cat)})
                  </option>
                ))}
              </select>
              <span>中抽取</span>
            </div>
            <button className="btn-draw" onClick={startDraw} disabled={getDrawableDishes().length === 0}>
              🎲 开始抽奖！
            </button>
          </div>

          <div className="dish-list-toggle">
            <button onClick={() => setShowDishList(!showDishList)}>
              {showDishList ? '📖 收起菜单' : '📋 查看/管理菜单'} ({dishes.length})
            </button>
          </div>

          {showDishList && (
            <div className="dish-list">
              {dishes.length === 0 ? (
                <p className="empty-text">还没有添加菜品</p>
              ) : (
                dishes.map(dish => (
                  <div key={dish.id} className="dish-item">
                    {editingDish === dish.id ? (
                      <div className="edit-form">
                        <input
                          value={editForm.name}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          autoFocus
                        />
                        <select
                          value={editForm.category}
                          onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                        >
                          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                        <button className="btn-save" onClick={() => saveEdit(dish.id)}>✓</button>
                        <button className="btn-cancel" onClick={cancelEdit}>✕</button>
                      </div>
                    ) : (
                      <>
                        <span className="dish-name">{dish.name}</span>
                        <span className="dish-tag">{dish.category}</span>
                        <div className="dish-actions">
                          <button onClick={() => startEdit(dish)}>✏️</button>
                          <button onClick={() => deleteDish(dish.id)}>🗑️</button>
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* 右侧：菜谱搜索 */}
        <div className="section recipe-section">
          <h2>🔍 搜索菜谱</h2>
          
          <div className="search-form">
            <input
              type="text"
              placeholder="搜索任意菜名（支持中文自动翻译）..."
              value={apiSearchInput}
              onChange={(e) => setApiSearchInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && searchMealDB(apiSearchInput)}
            />
            <button onClick={() => searchMealDB(apiSearchInput)}>搜索</button>
            <button className="btn-xiaohongshu" onClick={() => openXiaohongshu(apiSearchInput)}>
              📕 小红书
            </button>
          </div>

          <div className="quick-btns">
            {['中餐', '西餐', '日料', '甜点'].map(cat => (
              <button key={cat} onClick={() => searchByCategory(cat)}>{cat}</button>
            ))}
            <button className="random-btn" onClick={getRandomMeal}>🎲 随机</button>
            <button className="btn-xhs" onClick={() => openXiaohongshu('今天吃什么 推荐')}>
              🔥 小红书推荐
            </button>
          </div>

          {loading && <div className="loading">加载中...</div>}

          {!selectedRecipe && apiResults.length > 0 && (
            <div className="results-grid">
              {apiResults.map(meal => (
                <div key={meal.idMeal} className="meal-card" onClick={() => getRecipeDetail(meal.idMeal)}>
                  <img src={meal.strMealThumb} alt={meal.strMeal} />
                  <div className="meal-name">{meal.strMeal}</div>
                </div>
              ))}
            </div>
          )}

          {selectedRecipe && (
            <div className="recipe-detail">
              <button className="btn-back" onClick={() => setSelectedRecipe(null)}>← 返回</button>
              <div className="recipe-head">
                <img src={selectedRecipe.strMealThumb} alt="" />
                <div>
                  <h3>{selectedRecipe.strMeal}</h3>
                  <div className="tags">
                    {selectedRecipe.strCategory && <span>{categoryMapEn[selectedRecipe.strCategory] || selectedRecipe.strCategory}</span>}
                    {selectedRecipe.strArea && <span>{areaMapEn[selectedRecipe.strArea] || selectedRecipe.strArea}</span>}
                  </div>
                  <button className="btn-xhs-recipe" onClick={() => openXiaohongshu(selectedRecipe.strMeal + ' 做法')}>
                    📕 在小红书查看做法
                  </button>
                </div>
              </div>
              <div className="recipe-body">
                <h4>🥗 食材</h4>
                <ul className="ingredients">
                  {getIngredients(selectedRecipe).map((ing, i) => <li key={i}>{ing.translated}</li>)}
                </ul>
                <h4>📖 做法 {translating && <small>(翻译中...)</small>}</h4>
                <p className="instructions">{translatedInstructions || selectedRecipe.strInstructions}</p>
                {selectedRecipe.strYoutube && (
                  <a href={selectedRecipe.strYoutube} target="_blank" rel="noreferrer" className="video-link">🎬 视频教程</a>
                )}
              </div>
            </div>
          )}

          {/* 搜索无结果时的提示 */}
          {!loading && !selectedRecipe && apiResults.length === 0 && lastSearchQuery && (
            <div className="no-result">
              <p>😅 在菜谱库中没有找到「{lastSearchQuery}」</p>
              <p>这个数据库主要收录西方菜谱，中国菜可能没有收录</p>
              <button className="btn-xiaohongshu" onClick={() => openXiaohongshu(lastSearchQuery + ' 做法')}>
                📕 去小红书搜索「{lastSearchQuery}」的做法
              </button>
            </div>
          )}

          {/* 初始提示 */}
          {!loading && !selectedRecipe && apiResults.length === 0 && !lastSearchQuery && (
            <div className="hint">
              <p>💡 输入任意菜名搜索，支持中文自动翻译</p>
              <p>💡 找不到的菜可以用「📕 小红书」搜索</p>
            </div>
          )}
        </div>
      </div>

      {/* 抽奖蒙版弹窗 */}
      {showDrawModal && (
        <div className="draw-modal" onClick={drawPhase === 'result' ? closeDrawModal : undefined}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            {drawPhase === 'shaking' && (
              <div className="shaking-envelope">
                <div className="envelope-shake">
                  <div className="env-body">
                    <div className="env-flap"></div>
                    <div className="env-front">?</div>
                  </div>
                </div>
                <p className="shake-text">抽取中...</p>
              </div>
            )}

            {drawPhase === 'opening' && (
              <div className="opening-envelope">
                <div className="envelope-open">
                  <div className="env-body">
                    <div className="env-flap open"></div>
                    <div className="env-front"></div>
                  </div>
                </div>
              </div>
            )}

            {drawPhase === 'result' && drawnDish && (
              <div className="result-display">
                <div className="result-card">
                  <div className="confetti">🎉</div>
                  <h2>今晚就吃</h2>
                  <div className="result-name">{drawnDish.name}</div>
                  <span className="result-tag">{drawnDish.category}</span>
                  <button className="btn-xhs-result" onClick={() => openXiaohongshu(drawnDish.name + ' 做法')}>
                    📕 去小红书看做法
                  </button>
                </div>
                <div className="result-actions">
                  <button className="btn-retry" onClick={(e) => { e.stopPropagation(); closeDrawModal(); setTimeout(startDraw, 100); }}>
                    🔄 再抽一次
                  </button>
                  <button className="btn-close" onClick={closeDrawModal}>
                    ✓ 就这个了
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default App
