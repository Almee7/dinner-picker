import { useState, useEffect } from 'react'
import './App.css'

// 常见中文菜名到英文的映射（包含具体菜名）
const dishNameMap = {
  // 具体中餐菜名
  '宫保鸡丁': 'kung pao chicken', '麻婆豆腐': 'mapo tofu', '糖醋里脊': 'sweet and sour pork',
  '糖醋排骨': 'sweet and sour ribs', '红烧肉': 'braised pork', '红烧牛肉': 'braised beef',
  '鱼香肉丝': 'fish flavored pork', '回锅肉': 'twice cooked pork', '水煮鱼': 'boiled fish',
  '酸辣汤': 'hot and sour soup', '蛋花汤': 'egg drop soup', '馄饨汤': 'wonton soup',
  '北京烤鸭': 'peking duck', '烤鸭': 'roast duck', '叉烧': 'char siu',
  '炸酱面': 'zha jiang noodles', '担担面': 'dan dan noodles', '兰州拉面': 'lanzhou noodles',
  '扬州炒饭': 'yangzhou fried rice', '蛋炒饭': 'egg fried rice',
  '小笼包': 'xiao long bao', '锅贴': 'potsticker', '煎饺': 'fried dumpling',
  '春卷': 'spring roll', '蛋卷': 'egg roll', '虾饺': 'shrimp dumpling',
  '干煸四季豆': 'dry fried green beans', '蒜蓉西兰花': 'garlic broccoli',
  '番茄炒蛋': 'tomato egg', '西红柿炒鸡蛋': 'tomato egg',
  '咕噜肉': 'sweet and sour pork', '左宗棠鸡': 'general tso chicken',
  '芝麻鸡': 'sesame chicken', '柠檬鸡': 'lemon chicken', '橙皮鸡': 'orange chicken',
  '蒙古牛肉': 'mongolian beef', '青椒牛肉': 'pepper steak',
  // 日料
  '寿司': 'sushi', '刺身': 'sashimi', '天妇罗': 'tempura', '拉面': 'ramen',
  '乌冬面': 'udon', '味噌汤': 'miso soup', '照烧鸡': 'teriyaki chicken',
  '炸猪排': 'tonkatsu', '日式咖喱': 'japanese curry', '牛丼': 'gyudon',
  '亲子丼': 'oyakodon', '章鱼烧': 'takoyaki', '大阪烧': 'okonomiyaki',
  // 韩餐
  '石锅拌饭': 'bibimbap', '韩式烤肉': 'korean bbq', '泡菜': 'kimchi',
  '部队锅': 'budae jjigae', '炸鸡': 'fried chicken', '年糕': 'tteokbokki',
  // 西餐
  '意大利面': 'pasta', '肉酱面': 'bolognese', '奶油培根面': 'carbonara',
  '披萨': 'pizza', '玛格丽特披萨': 'margherita pizza',
  '牛排': 'steak', '菲力牛排': 'filet mignon', '肋眼牛排': 'ribeye steak',
  '汉堡': 'burger', '芝士汉堡': 'cheeseburger',
  '凯撒沙拉': 'caesar salad', '希腊沙拉': 'greek salad',
  '法式洋葱汤': 'french onion soup', '奶油蘑菇汤': 'cream of mushroom soup',
  '烤鸡': 'roast chicken', '炸鱼薯条': 'fish and chips',
  '千层面': 'lasagna', '烩饭': 'risotto',
  // 甜点
  '提拉米苏': 'tiramisu', '芝士蛋糕': 'cheesecake', '巧克力蛋糕': 'chocolate cake',
  '苹果派': 'apple pie', '布朗尼': 'brownie', '马卡龙': 'macaron',
  '冰淇淋': 'ice cream', '奶油泡芙': 'cream puff', '焦糖布丁': 'creme brulee',
  '舒芙蕾': 'souffle', '班戟': 'pancake', '华夫饼': 'waffle',
  // 泰餐/东南亚
  '冬阴功': 'tom yum', '绿咖喱': 'green curry', '炒河粉': 'pad thai',
  '椰浆饭': 'nasi lemak', '沙嗲': 'satay', '咖喱鸡': 'curry chicken',
  // 印度菜
  '咖喱': 'curry', '印度烤饼': 'naan', '黄油鸡': 'butter chicken', '咖喱羊肉': 'lamb curry',
  // 基础食材关键词
  '鸡肉': 'chicken', '牛肉': 'beef', '猪肉': 'pork', '羊肉': 'lamb',
  '鱼': 'fish', '虾': 'shrimp', '蛋': 'egg', '豆腐': 'tofu',
  '面条': 'noodles', '米饭': 'rice', '饺子': 'dumpling', '汤': 'soup',
  '沙拉': 'salad', '三明治': 'sandwich', '蛋糕': 'cake', '饼干': 'cookies',
  '鸡': 'chicken', '肉': 'meat', '蔬菜': 'vegetable', '水果': 'fruit',
  '海鲜': 'seafood', '面': 'noodle', '饭': 'rice', '粥': 'porridge',
  '甜点': 'dessert', '早餐': 'breakfast', '午餐': 'lunch', '晚餐': 'dinner',
  '烤肉': 'roast', '炒饭': 'fried rice', '炒面': 'chow mein', '糖醋': 'sweet and sour'
}

// 英文食材翻译映射
const ingredientMap = {
  'chicken': '鸡肉', 'beef': '牛肉', 'pork': '猪肉', 'lamb': '羊肉',
  'fish': '鱼', 'shrimp': '虾', 'egg': '鸡蛋', 'eggs': '鸡蛋',
  'onion': '洋葱', 'garlic': '大蒜', 'ginger': '生姜', 'tomato': '番茄',
  'potato': '土豆', 'carrot': '胡萝卜', 'celery': '芹菜', 'pepper': '胡椒/辣椒',
  'salt': '盐', 'sugar': '糖', 'oil': '油', 'butter': '黄油',
  'flour': '面粉', 'rice': '米', 'noodles': '面条', 'pasta': '意面',
  'milk': '牛奶', 'cream': '奶油', 'cheese': '奶酪', 'yogurt': '酸奶',
  'soy sauce': '酱油', 'vinegar': '醋', 'wine': '酒', 'water': '水',
  'lemon': '柠檬', 'lime': '青柠', 'orange': '橙子', 'apple': '苹果',
  'mushroom': '蘑菇', 'spinach': '菠菜', 'broccoli': '西兰花',
  'cucumber': '黄瓜', 'lettuce': '生菜', 'cabbage': '卷心菜',
  'bean': '豆子', 'corn': '玉米', 'pea': '豌豆', 'tofu': '豆腐',
  'olive oil': '橄榄油', 'sesame oil': '芝麻油', 'vegetable oil': '植物油',
  'chicken breast': '鸡胸肉', 'chicken thigh': '鸡腿', 'ground beef': '牛肉末',
  'bacon': '培根', 'ham': '火腿', 'sausage': '香肠', 'prawn': '大虾',
  'cup': '杯', 'tablespoon': '汤匙', 'teaspoon': '茶匙', 'tbsp': '汤匙', 'tsp': '茶匙',
  'pound': '磅', 'ounce': '盎司', 'gram': '克', 'kg': '公斤', 'ml': '毫升',
  'chopped': '切碎', 'sliced': '切片', 'diced': '切丁', 'minced': '剁碎',
  'fresh': '新鲜', 'dried': '干', 'canned': '罐装', 'frozen': '冷冻',
  'clove': '瓣', 'cloves': '瓣', 'large': '大', 'small': '小', 'medium': '中'
}

// 菜品类别翻译
const categoryMap = {
  'Beef': '牛肉类', 'Chicken': '鸡肉类', 'Pork': '猪肉类', 'Lamb': '羊肉类',
  'Seafood': '海鲜类', 'Vegetarian': '素食', 'Vegan': '纯素',
  'Dessert': '甜点', 'Breakfast': '早餐', 'Side': '配菜',
  'Starter': '前菜', 'Pasta': '意面', 'Miscellaneous': '其他',
  'Goat': '羊肉类'
}

// 地区翻译
const areaMap = {
  'American': '美式', 'British': '英式', 'Canadian': '加拿大',
  'Chinese': '中式', 'Japanese': '日式', 'Korean': '韩式',
  'French': '法式', 'Italian': '意式', 'Mexican': '墨西哥',
  'Indian': '印度', 'Thai': '泰式', 'Vietnamese': '越南',
  'Greek': '希腊', 'Spanish': '西班牙', 'Turkish': '土耳其',
  'Moroccan': '摩洛哥', 'Egyptian': '埃及', 'Jamaican': '牙买加',
  'Irish': '爱尔兰', 'Dutch': '荷兰', 'Polish': '波兰',
  'Russian': '俄式', 'Malaysian': '马来', 'Filipino': '菲律宾',
  'Croatian': '克罗地亚', 'Portuguese': '葡萄牙', 'Tunisian': '突尼斯',
  'Unknown': '未知'
}

// 翻译食材文本
const translateIngredient = (text) => {
  if (!text) return text
  let result = text
  const lowerText = text.toLowerCase()
  
  // 按长度排序，先匹配长的词组
  const sortedEntries = Object.entries(ingredientMap).sort((a, b) => b[0].length - a[0].length)
  
  for (const [en, zh] of sortedEntries) {
    const regex = new RegExp(en, 'gi')
    if (regex.test(lowerText)) {
      result = result.replace(regex, zh)
    }
  }
  return result
}

// 中文转英文搜索词
const translateToEnglish = (query) => {
  let result = query.trim()
  // 检查是否包含中文
  if (/[\u4e00-\u9fa5]/.test(result)) {
    // 按长度排序，先匹配长的词
    const sortedEntries = Object.entries(dishNameMap).sort((a, b) => b[0].length - a[0].length)
    for (const [zh, en] of sortedEntries) {
      if (result.includes(zh)) {
        result = result.replace(zh, en)
      }
    }
  }
  return result
}

// 翻译类别
const translateCategory = (cat) => categoryMap[cat] || cat
// 翻译地区
const translateArea = (area) => areaMap[area] || area

function App() {
  // 从 localStorage 初始化菜品（惰性初始化）
  const [dishes, setDishes] = useState(() => {
    const saved = localStorage.getItem('myDishes')
    return saved ? JSON.parse(saved) : []
  })
  const [newDish, setNewDish] = useState({ name: '', category: '' })
  const [selectedDish, setSelectedDish] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchCategory, setSearchCategory] = useState('')
  const [apiResults, setApiResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [isSpinning, setIsSpinning] = useState(false)
  const [apiSearchInput, setApiSearchInput] = useState('')
  const [translatedInstructions, setTranslatedInstructions] = useState('')
  const [translating, setTranslating] = useState(false)

  const categories = ['中餐', '西餐', '日料', '韩餐', '快餐', '甜点', '其他']

  // 保存菜品到 localStorage（dishes 变化时自动保存）
  useEffect(() => {
    localStorage.setItem('myDishes', JSON.stringify(dishes))
  }, [dishes])

  // 当选中菜谱变化时，翻译说明
  useEffect(() => {
    if (selectedRecipe && selectedRecipe.strInstructions) {
      translateInstructions(selectedRecipe.strInstructions)
    } else {
      setTranslatedInstructions('')
    }
  }, [selectedRecipe])

  // 翻译做法说明（使用免费翻译 API）
  const translateInstructions = async (text) => {
    setTranslating(true)
    try {
      // 使用 MyMemory 免费翻译 API
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.substring(0, 500))}&langpair=en|zh`
      )
      const data = await response.json()
      if (data.responseStatus === 200 && data.responseData) {
        setTranslatedInstructions(data.responseData.translatedText)
      } else {
        setTranslatedInstructions(text) // 翻译失败则显示原文
      }
    } catch (error) {
      console.error('翻译失败:', error)
      setTranslatedInstructions(text)
    }
    setTranslating(false)
  }

  // 添加菜品
  const addDish = () => {
    if (newDish.name.trim()) {
      setDishes([...dishes, { 
        id: Date.now(), 
        name: newDish.name.trim(), 
        category: newDish.category || '其他' 
      }])
      setNewDish({ name: '', category: '' })
    }
  }

  // 删除菜品
  const deleteDish = (id) => {
    setDishes(dishes.filter(d => d.id !== id))
  }

  // 随机选择菜品
  const randomSelect = () => {
    if (dishes.length === 0) {
      alert('请先添加一些菜品！')
      return
    }
    
    setIsSpinning(true)
    setSelectedDish(null)
    
    // 动画效果：快速切换显示
    let count = 0
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * dishes.length)
      setSelectedDish(dishes[randomIndex])
      count++
      if (count > 15) {
        clearInterval(interval)
        setIsSpinning(false)
        // 最终选择
        const finalIndex = Math.floor(Math.random() * dishes.length)
        setSelectedDish(dishes[finalIndex])
      }
    }, 100)
  }

  // 按类别筛选
  const filterByCategory = (category) => {
    setSearchCategory(category)
  }

  // 获取筛选后的菜品
  const getFilteredDishes = () => {
    return dishes.filter(dish => {
      const matchCategory = !searchCategory || dish.category === searchCategory
      const matchQuery = !searchQuery || dish.name.toLowerCase().includes(searchQuery.toLowerCase())
      return matchCategory && matchQuery
    })
  }

  // 搜索 TheMealDB API（支持中文转英文）
  const searchMealDB = async (query) => {
    if (!query.trim()) return
    
    // 将中文转换为英文
    const englishQuery = translateToEnglish(query)
    
    setLoading(true)
    try {
      const response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(englishQuery)}`
      )
      const data = await response.json()
      setApiResults(data.meals || [])
    } catch (error) {
      console.error('搜索失败:', error)
      setApiResults([])
    }
    setLoading(false)
  }

  // 按类别搜索 API
  const searchByCategory = async (category) => {
    const apiCategoryMap = {
      '中餐': 'Chinese',
      '西餐': 'American',
      '日料': 'Japanese',
      '韩餐': 'Korean',
      '快餐': 'Miscellaneous',
      '甜点': 'Dessert',
      '其他': 'Miscellaneous'
    }
    
    setLoading(true)
    try {
      const response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/filter.php?a=${apiCategoryMap[category] || 'American'}`
      )
      const data = await response.json()
      setApiResults(data.meals || [])
    } catch (error) {
      console.error('搜索失败:', error)
      setApiResults([])
    }
    setLoading(false)
  }

  // 获取菜谱详情
  const getRecipeDetail = async (mealId) => {
    setLoading(true)
    setTranslatedInstructions('')
    try {
      const response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`
      )
      const data = await response.json()
      if (data.meals && data.meals[0]) {
        setSelectedRecipe(data.meals[0])
      }
    } catch (error) {
      console.error('获取详情失败:', error)
    }
    setLoading(false)
  }

  // 获取随机推荐
  const getRandomMeal = async () => {
    setLoading(true)
    setTranslatedInstructions('')
    try {
      const response = await fetch(
        'https://www.themealdb.com/api/json/v1/1/random.php'
      )
      const data = await response.json()
      if (data.meals && data.meals[0]) {
        setSelectedRecipe(data.meals[0])
      }
    } catch (error) {
      console.error('获取随机菜谱失败:', error)
    }
    setLoading(false)
  }

  // 格式化食材列表（带翻译）
  const getIngredients = (meal) => {
    const ingredients = []
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}`]
      const measure = meal[`strMeasure${i}`]
      if (ingredient && ingredient.trim()) {
        const original = `${measure || ''} ${ingredient}`.trim()
        const translated = translateIngredient(original)
        ingredients.push({ original, translated })
      }
    }
    return ingredients
  }

  return (
    <div className="app">
      <header className="header">
        <h1>🍽️ 晚餐选择器</h1>
        <p>不知道吃什么？让我来帮你决定！</p>
      </header>

      <div className="main-container">
        {/* 左侧：自定义菜品管理 */}
        <div className="section custom-dishes">
          <h2>📝 我的菜单</h2>
          
          {/* 添加菜品 */}
          <div className="add-dish-form">
            <input
              type="text"
              placeholder="输入菜品名称..."
              value={newDish.name}
              onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && addDish()}
            />
            <select
              value={newDish.category}
              onChange={(e) => setNewDish({ ...newDish, category: e.target.value })}
            >
              <option value="">选择类别</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <button className="btn-add" onClick={addDish}>添加</button>
          </div>

          {/* 搜索和筛选 */}
          <div className="filter-bar">
            <input
              type="text"
              placeholder="搜索菜品..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select
              value={searchCategory}
              onChange={(e) => filterByCategory(e.target.value)}
            >
              <option value="">全部类别</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* 菜品列表 */}
          <div className="dish-list">
            {getFilteredDishes().length === 0 ? (
              <p className="empty-hint">还没有添加菜品，快来添加吧！</p>
            ) : (
              getFilteredDishes().map(dish => (
                <div key={dish.id} className="dish-item">
                  <span className="dish-name">{dish.name}</span>
                  <span className="dish-category">{dish.category}</span>
                  <button className="btn-delete" onClick={() => deleteDish(dish.id)}>×</button>
                </div>
              ))
            )}
          </div>

          {/* 随机选择按钮 */}
          <button 
            className={`btn-random ${isSpinning ? 'spinning' : ''}`} 
            onClick={randomSelect}
            disabled={isSpinning}
          >
            {isSpinning ? '🎰 选择中...' : '🎲 随机选一个！'}
          </button>

          {/* 选中结果 */}
          {selectedDish && !isSpinning && (
            <div className="selected-result">
              <h3>今晚就吃：</h3>
              <div className="selected-dish">
                <span className="dish-name">{selectedDish.name}</span>
                <span className="dish-category">{selectedDish.category}</span>
              </div>
            </div>
          )}
        </div>

        {/* 右侧：在线菜谱搜索 */}
        <div className="section online-recipes">
          <h2>🔍 搜索菜谱</h2>
          
          {/* 搜索框 */}
          <div className="search-form">
            <input
              type="text"
              placeholder="搜索菜名（宫保鸡丁、提拉米苏、寿司...）"
              value={apiSearchInput}
              onChange={(e) => setApiSearchInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && searchMealDB(apiSearchInput)}
            />
            <button className="btn-search" onClick={() => searchMealDB(apiSearchInput)}>
              搜索
            </button>
          </div>

          {/* 快速类别搜索 */}
          <div className="quick-search">
            <span>快速搜索：</span>
            {['中餐', '西餐', '日料', '甜点'].map(cat => (
              <button key={cat} className="btn-category" onClick={() => searchByCategory(cat)}>
                {cat}
              </button>
            ))}
            <button className="btn-random-api" onClick={getRandomMeal}>
              🎲 随机推荐
            </button>
          </div>

          {/* 加载状态 */}
          {loading && <div className="loading">加载中...</div>}

          {/* 搜索结果 */}
          {!selectedRecipe && apiResults.length > 0 && (
            <div className="api-results">
              {apiResults.map(meal => (
                <div 
                  key={meal.idMeal} 
                  className="meal-card"
                  onClick={() => getRecipeDetail(meal.idMeal)}
                >
                  <img src={meal.strMealThumb} alt={meal.strMeal} />
                  <div className="meal-info">
                    <h4>{meal.strMeal}</h4>
                    {meal.strCategory && <span className="meal-category">{translateCategory(meal.strCategory)}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 菜谱详情 */}
          {selectedRecipe && (
            <div className="recipe-detail">
              <button className="btn-back" onClick={() => setSelectedRecipe(null)}>
                ← 返回列表
              </button>
              <div className="recipe-header">
                <img src={selectedRecipe.strMealThumb} alt={selectedRecipe.strMeal} />
                <div className="recipe-title">
                  <h3>{selectedRecipe.strMeal}</h3>
                  <div className="recipe-tags">
                    {selectedRecipe.strCategory && (
                      <span className="tag">{translateCategory(selectedRecipe.strCategory)}</span>
                    )}
                    {selectedRecipe.strArea && (
                      <span className="tag">{translateArea(selectedRecipe.strArea)}</span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="recipe-content">
                <div className="ingredients">
                  <h4>🥗 食材</h4>
                  <ul>
                    {getIngredients(selectedRecipe).map((ing, idx) => (
                      <li key={idx} title={ing.original}>{ing.translated}</li>
                    ))}
                  </ul>
                </div>
                
                <div className="instructions">
                  <h4>📖 做法 {translating && <span style={{fontSize: '0.8rem', color: '#667eea'}}>（翻译中...）</span>}</h4>
                  <p>{translatedInstructions || selectedRecipe.strInstructions}</p>
                </div>

                {selectedRecipe.strYoutube && (
                  <div className="video-link">
                    <a href={selectedRecipe.strYoutube} target="_blank" rel="noopener noreferrer">
                      🎬 观看视频教程
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          {!loading && !selectedRecipe && apiResults.length === 0 && (
            <div className="search-hint">
              <p>💡 支持搜索具体菜名：宫保鸡丁、麻婆豆腐、提拉米苏、寿司...</p>
              <p>💡 也支持搜索食材：鸡肉、牛肉、鱼、蛋糕、披萨...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
