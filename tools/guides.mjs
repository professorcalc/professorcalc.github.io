// The narrower pages (chain-rule.html, related-rates.html, ...). All of their text and math lives here.
// After a change, run:  node tools/build-topic-pages.mjs
//
// Text is ["English", "Монгол"], or one string when both languages read the same.
// Math goes between $ signs:  \f{top}{bottom} fraction, \r{x} root, ^{2} power, _{n} subscript, \L{x→0} limit,
// \i integral, \I{a}{b} integral from a to b, \S{n=1}{∞} sum, \t{cm/s} upright text.
// line = the heading of the rule. hook = the description under links to the page.
// pics = every worked example has its own moving picture in topic-pages.js.
// table.phone = how the table folds on a phone: "stack" (one column) or "labels" (heading beside each value).
// lesson = number of the matching lesson on the parent topic page, which links here.
// enOnly = there is no Mongolian text yet, so the page is only made in English.
// also = another topic page that should link here.

export const GUIDES = [
{
  id: "chain-rule", parent: "derivatives", lesson: 4, unit: 3,
  name: ["Chain rule", "Гинжин дүрэм"],
  line: ["Every layer adds one more factor.", "Давхарга бүр нэг үржигдэхүүн нэмнэ."],
  hook: ["Derivatives of functions inside functions", "Функц доторх функцийн уламжлал"],
  title: ["Chain Rule Explained: Steps, Worked Examples, Practice", "Гинжин дүрэм: алхам, бодсон жишээ, дасгал | AP Calculus"],
  desc: ["How to use the chain rule in AP Calculus: how to spot the inside function, five worked examples from easy to exam level, common mistakes, and practice with answers.",
    "Гинжин дүрмийг хэрхэн хэрэглэх вэ: дотоод функцийг таних арга, алхам алхмаар бодсон таван жишээ, түгээмэл алдаа, хариутай дасгал. AP Calculus, монгол хэлээр."],
  lede: ["Use the chain rule when one function sits inside another, like $(3x^2 + 1)^5$. Take the derivative of the outside, leave the inside alone, then multiply by the derivative of the inside.",
    "Нэг функц нөгөөгийнхөө дотор байвал, жишээ нь $(3x^2 + 1)^5$, гинжин дүрэм хэрэглэнэ. Гадна функцээс уламжлал авч, дотрыг нь хэвээр үлдээгээд, дотоод функцийн уламжлалаар үржүүлнэ."],
  rule: ["$\\f{d}{dx} f(g(x)) = f′(g(x)) · g′(x)$", ["In Leibniz notation, with $u = g(x)$: $\\f{dy}{dx} = \\f{dy}{du} · \\f{du}{dx}$", "Лейбницийн тэмдэглэгээгээр, $u = g(x)$ гэвэл: $\\f{dy}{dx} = \\f{dy}{du} · \\f{du}{dx}$"]],
  steps: [
    ["Name the inside. Ask what you would calculate first if you plugged in a number for $x$. That is the inside function $u$.", "Дотоод функцийг ол. $x$-ийн оронд тоо тавибал хамгийн түрүүнд юуг бодох вэ? Тэр нь дотоод функц $u$."],
    ["Take the derivative of the outside and copy the inside unchanged.", "Гадна функцээс уламжлал аваад дотрыг нь өөрчлөхгүй хуулж бич."],
    ["Multiply by the derivative of the inside.", "Дотоод функцийн уламжлалаар үржүүл."],
    ["Look at the inside again. If it is also a composite function, repeat.", "Дотоод функцээ дахин хар. Тэр нь бас давхар функц бол давтана."]
  ],
  table: { phone: "labels", h: ["Find the inside function", "Дотоод функцийг олох"], head: [["Function", "Функц"], ["Outside", "Гадна"], ["Inside", "Дотор"], ["Derivative", "Уламжлал"]],
    rows: [
      ["$e^{x^2}$", "$e^u$", "$x^2$", "$2x e^{x^2}$"],
      ["$ln(cos x)$", "$ln u$", "$cos x$", "$\\f{−sin x}{cos x} = −tan x$"],
      ["$(x^3 − x)^7$", "$u^7$", "$x^3 − x$", "$7(x^3 − x)^6 (3x^2 − 1)$"],
      ["$tan(5x)$", "$tan u$", "$5x$", "$5 sec^2(5x)$"]
    ] },
  examples: [
    { t: ["A power of a function", "Функцийн зэрэг"], q: ["Differentiate $y = (3x^2 + 1)^5$.", "$y = (3x^2 + 1)^5$ функцийн уламжлалыг ол."], s: [
      ["$u = 3x^2 + 1,  u′ = 6x$", ["The fifth power is outside. The parentheses are the inside.", "Тавдугаар зэрэг нь гадна, хаалт доторх нь дотоод функц."]],
      ["$y′ = 5(3x^2 + 1)^4 · 6x$", ["Power rule on the outside, inside unchanged, times $u′$.", "Гадна нь зэргийн дүрэм, дотрыг хэвээр үлдээж, $u′$-ээр үржүүлнэ."]],
      ["$y′ = 30x(3x^2 + 1)^4$", ["Multiply $5 · 6x$. There is no need to expand.", "$5 · 6x$-ийг үржүүлнэ. Хаалтыг задлах шаардлагагүй."]] ] },
    { t: ["A square root", "Квадрат язгуур"], q: ["Differentiate $y = \\r{5 − 2x}$.", "$y = \\r{5 − 2x}$ функцийн уламжлалыг ол."], s: [
      ["$y = (5 − 2x)^{1/2}$", ["Write the root as a power first.", "Эхлээд язгуурыг зэрэг болгож бич."]],
      ["$y′ = \\f{1}{2}(5 − 2x)^{−1/2} · (−2)$", ["The derivative of the inside is $−2$. This minus sign is easy to lose.", "Дотоод функцийн уламжлал $−2$. Энэ хасах тэмдгийг мартах нь элбэг."]],
      ["$y′ = \\f{−1}{\\r{5 − 2x}}$", ["The $\\f{1}{2}$ and the $2$ cancel.", "$\\f{1}{2}$ ба $2$ хураагдана."]] ] },
    { t: ["Three layers", "Гурван давхарга"], q: ["Differentiate $y = sin^2(4x)$.", "$y = sin^2(4x)$ функцийн уламжлалыг ол."], s: [
      ["$y = (sin(4x))^2$", ["Rewriting shows the layers: a square, then sine, then $4x$.", "Ингэж бичвэл давхаргууд харагдана: квадрат, синус, $4x$."]],
      ["$y′ = 2 sin(4x) · cos(4x) · 4$", ["Work from the outside in, one factor for each layer.", "Гаднаас дотогш, давхарга бүрт нэг үржигдэхүүн."]],
      ["$y′ = 8 sin(4x) cos(4x)$", ["This also equals $4 sin(8x)$, so a multiple-choice answer may look different from yours.", "Энэ нь $4 sin(8x)$-тэй тэнцүү. Тиймээс сонгох хариулт таныхаас өөр харагдаж болно."]] ] },
    { t: ["Chain rule inside the product rule", "Үржвэрийн дүрэмтэй хамт"], q: ["Differentiate $y = x e^{−3x}$.", "$y = x e^{−3x}$ функцийн уламжлалыг ол."], s: [
      ["$y′ = (1) e^{−3x} + x · (e^{−3x})′$", ["The last operation is a product, so start with the product rule.", "Хамгийн сүүлийн үйлдэл нь үржвэр тул үржвэрийн дүрмээс эхэлнэ."]],
      ["$(e^{−3x})′ = −3e^{−3x}$", ["Only this piece needs the chain rule.", "Гинжин дүрэм зөвхөн энэ хэсэгт хэрэгтэй."]],
      ["$y′ = e^{−3x}(1 − 3x)$", ["Factor. This form makes it easy to see that $y′ = 0$ at $x = \\f{1}{3}$.", "Үржигдэхүүн болгон задал. Ингэвэл $x = \\f{1}{3}$ үед $y′ = 0$ болох нь шууд харагдана."]] ] },
    { t: ["Values from a table", "Хүснэгтийн утгаар бодох"], q: ["$h(x) = f(g(x))$, with $g(2) = 5$, $g′(2) = −3$, $f′(2) = 7$ and $f′(5) = 4$. Find $h′(2)$.", "$h(x) = f(g(x))$ ба $g(2) = 5$, $g′(2) = −3$, $f′(2) = 7$, $f′(5) = 4$ бол $h′(2)$-ыг ол."], s: [
      ["$h′(2) = f′(g(2)) · g′(2)$", ["Write the rule before using any numbers.", "Тоо орлуулахаасаа өмнө дүрмээ бич."]],
      ["$= f′(5) · g′(2)$", ["$f′$ is evaluated at $g(2) = 5$, not at $2$. The value $f′(2) = 7$ is there to trap you.", "$f′$-ийг $2$ дээр биш, $g(2) = 5$ дээр авна. $f′(2) = 7$ бол урхи."]],
      ["$= 4 · (−3) = −12$", ["This type of question appears often, because it checks whether you know the rule and not just the algebra.", "Ийм асуулт алгебр биш, дүрмээ ойлгосон эсэхийг шалгадаг тул их тааралддаг."]] ] }
  ],
  mistakes: [
    ["$\\f{d}{dx} cos(x^2) = −sin(2x)$", "$−2x sin(x^2)$", ["The inside stays $x^2$. Its derivative $2x$ goes in front as a factor.", "Дотор нь $x^2$ хэвээр үлдэнэ. Түүний уламжлал $2x$ үржигдэхүүн болж урд нь гарна."]],
    ["$\\f{d}{dx} (2x + 1)^3 = 3(2x + 1)^2$", "$6(2x + 1)^2$", ["The derivative of the inside, $2$, is missing.", "Дотоод функцийн уламжлал $2$ дутуу байна."]],
    ["$\\f{d}{dx} e^{5x} = 5x e^{5x − 1}$", "$5e^{5x}$", ["The power rule is for a variable base. Here the variable is in the exponent.", "Зэргийн дүрэм суурь нь хувьсагч үед л хэрэглэгдэнэ. Энд хувьсагч зэрэгт байна."]]
  ],
  exam: [
    ["Questions often mix the chain rule with tables or graphs of $f$ and $g$, so write $f′(g(x)) · g′(x)$ before you look anything up.", "Гинжин дүрмийг $f$, $g$-ийн хүснэгт эсвэл графиктай хослуулж асуух нь элбэг. Утга хайхаасаа өмнө $f′(g(x)) · g′(x)$ гэж бич."],
    ["On free response you don’t have to simplify. A correct unsimplified derivative earns the point, and extra algebra is a chance to make an error.", "Нээлттэй хариултад хялбарчлах шаардлагагүй. Зөв бичсэн, хялбарчлаагүй уламжлал оноогоо авна. Илүү алгебр хийвэл алдах эрсдэл нэмэгдэнэ."],
    ["Implicit differentiation, related rates and u-substitution are all built on this rule.", "Далд уламжлал, холбоот хурд, u-орлуулга бүгд энэ дүрэмд тулгуурладаг."]
  ],
  practice: [
    { q: "$\\f{d}{dx} (x^2 + 4)^3 =$", o: ["$3(x^2 + 4)^2$", "$2x(x^2 + 4)^3$", "$6x(x^2 + 4)^2$", "$6x(x^2 + 4)^3$"], a: 2, e: ["Outside: $3(x^2 + 4)^2$. Inside: $2x$. Multiply to get $6x(x^2 + 4)^2$.", "Гадна: $3(x^2 + 4)^2$. Дотор: $2x$. Үржүүлбэл $6x(x^2 + 4)^2$."] },
    { q: "$\\f{d}{dx} ln(x^2 + 1) =$", o: ["$\\f{2x}{x^2 + 1}$", "$\\f{1}{x^2 + 1}$", "$\\f{1}{2x}$", "$2x ln(x^2 + 1)$"], a: 0, e: ["The derivative of $ln u$ is $\\f{1}{u}$, and then you multiply by $u′ = 2x$.", "$ln u$-ийн уламжлал $\\f{1}{u}$, дараа нь $u′ = 2x$-ээр үржүүлнэ."] },
    { q: ["If $f(x) = cos^3 x$, then $f′(x) =$", "$f(x) = cos^3 x$ бол $f′(x) =$"], o: ["$3 cos^2 x$", "$−3 sin^2 x$", "$3 cos^2 x sin x$", "$−3 cos^2 x sin x$"], a: 3, e: ["The cube is outside and $cos x$ is inside: $3 cos^2 x · (−sin x)$.", "Куб нь гадна, $cos x$ нь дотор: $3 cos^2 x · (−sin x)$."] },
    { q: ["$h(x) = f(x^2)$ and $f′(4) = 3$. What is $h′(2)$?", "$h(x) = f(x^2)$ ба $f′(4) = 3$ бол $h′(2)$ хэд вэ?"], o: ["$3$", "$12$", "$6$", "$24$"], a: 1, e: ["$h′(x) = f′(x^2) · 2x$, so $h′(2) = f′(4) · 4 = 12$.", "$h′(x) = f′(x^2) · 2x$ тул $h′(2) = f′(4) · 4 = 12$."] }
  ],
  related: ["implicit-differentiation", "u-substitution", "related-rates"]
},
{
  id: "implicit-differentiation", parent: "derivatives", lesson: 5, unit: 3,
  name: ["Implicit differentiation", "Далд уламжлал"],
  line: ["You can find the slope without solving for y.", "y-г ялгалгүйгээр налалтыг олж болно."],
  hook: ["Slopes when x and y are mixed together", "x, y холилдсон үед налалт олох"],
  title: ["Implicit Differentiation: Steps, Worked Examples, Practice", "Далд уламжлал: алхам, бодсон жишээ, дасгал | AP Calculus"],
  desc: ["Implicit differentiation step by step for AP Calculus: finding dy/dx, tangent lines, horizontal and vertical tangents, and second derivatives, with practice and answers.",
    "Далд уламжлалыг алхам алхмаар: dy/dx олох, шүргэгч шулуун, хэвтээ ба босоо шүргэгч, хоёрдугаар уламжлал, хариутай дасгал. AP Calculus, монгол хэлээр."],
  lede: ["Some curves, like $x^3 + y^3 = 9$, mix $x$ and $y$ together. You can find $\\f{dy}{dx}$ without solving for $y$: differentiate both sides, and attach $\\f{dy}{dx}$ every time you differentiate a $y$.",
    "$x^3 + y^3 = 9$ зэрэг муруйд $x$, $y$ хоёр холилдсон байдаг. $y$-г ялгалгүйгээр $\\f{dy}{dx}$-ийг олж болно: хоёр талаас уламжлал авч, $y$-ээс уламжлал авах бүрдээ $\\f{dy}{dx}$-ээр үржүүлнэ."],
  rule: ["$\\f{d}{dx} [y^n] = n y^{n − 1} · \\f{dy}{dx}$", ["This is the chain rule. $y$ is a function of $x$, so it counts as an inside function.", "Энэ бол гинжин дүрэм. $y$ нь $x$-ээс хамаарсан функц тул дотоод функц болно."]],
  steps: [
    ["Differentiate both sides with respect to $x$. Constants become $0$.", "Хоёр талаас $x$-ээр уламжлал ав. Тогтмол тоо $0$ болно."],
    ["Multiply by $\\f{dy}{dx}$ each time you differentiate a $y$. Use the product rule on terms like $xy$.", "$y$-ээс уламжлал авах бүрдээ $\\f{dy}{dx}$-ээр үржүүл. $xy$ зэрэг гишүүнд үржвэрийн дүрэм хэрэглэ."],
    ["Move every $\\f{dy}{dx}$ term to one side and everything else to the other.", "$\\f{dy}{dx}$-тэй гишүүдийг нэг талд, бусдыг нөгөө талд гарга."],
    ["Factor out $\\f{dy}{dx}$ and divide.", "$\\f{dy}{dx}$-ийг хаалтны өмнө гаргаад хуваа."]
  ],
  table: { h: ["What each term turns into", "Гишүүн бүрийн уламжлал"], head: [["Term", "Гишүүн"], ["Derivative with respect to x", "x-ээр авсан уламжлал"], ["Rule", "Дүрэм"]],
    rows: [
      ["$x^3$", "$3x^2$", ["Power rule", "Зэргийн дүрэм"]],
      ["$y^3$", "$3y^2 \\f{dy}{dx}$", ["Chain rule", "Гинжин дүрэм"]],
      ["$xy$", "$y + x \\f{dy}{dx}$", ["Product rule", "Үржвэрийн дүрэм"]],
      ["$sin y$", "$cos y · \\f{dy}{dx}$", ["Chain rule", "Гинжин дүрэм"]],
      ["$e^{xy}$", "$e^{xy}(y + x \\f{dy}{dx})$", ["Chain, then product", "Гинжин, дараа нь үржвэр"]]
    ] },
  examples: [
    { t: ["Slope at a point", "Цэг дээрх налалт"], q: ["Find the slope of $x^3 + y^3 = 9$ at $(1, 2)$.", "$x^3 + y^3 = 9$ муруйн $(1, 2)$ цэг дээрх налалтыг ол."], s: [
      ["$3x^2 + 3y^2 \\f{dy}{dx} = 0$", ["The $9$ becomes $0$.", "$9$ нь $0$ болно."]],
      ["$\\f{dy}{dx} = −\\f{x^2}{y^2}$", ["Solve for $\\f{dy}{dx}$. The answer can contain both $x$ and $y$.", "$\\f{dy}{dx}$-ийг ол. Хариунд $x$, $y$ хоёулаа байж болно."]],
      ["$\\f{dy}{dx} = −\\f{1}{4}$", ["Substitute $x = 1$ and $y = 2$.", "$x = 1$, $y = 2$-ыг орлуул."]] ] },
    { t: ["Tangent line with a product term", "Үржвэртэй муруйн шүргэгч"], q: ["Find the tangent line to $x^2 y + y^2 = 6$ at $(1, 2)$.", "$x^2 y + y^2 = 6$ муруйн $(1, 2)$ цэг дээрх шүргэгч шулууныг ол."], s: [
      ["$2xy + x^2 \\f{dy}{dx} + 2y \\f{dy}{dx} = 0$", ["$x^2 y$ is a product, so it gives two terms.", "$x^2 y$ нь үржвэр тул хоёр гишүүн гарна."]],
      ["$4 + \\f{dy}{dx} + 4 \\f{dy}{dx} = 0$", ["You only need the slope at one point, so substitute now. It saves algebra.", "Нэг цэг дээрх налалт л хэрэгтэй тул одоо орлуулбал алгебр багасна."]],
      ["$\\f{dy}{dx} = −\\f{4}{5}$", ["The two rates combine to $5 \\f{dy}{dx} = −4$.", "$5\\f{dy}{dx} = −4$ болно."]],
      ["$y − 2 = −\\f{4}{5}(x − 1)$", ["Point-slope form is a complete answer.", "Цэг ба налалтаар бичсэн энэ хэлбэр бүрэн хариулт болно."]] ] },
    { t: ["Horizontal and vertical tangents", "Хэвтээ ба босоо шүргэгч"], q: ["Where does $x^2 − xy + y^2 = 3$ have a horizontal tangent? A vertical one?", "$x^2 − xy + y^2 = 3$ муруй хаана хэвтээ, хаана босоо шүргэгчтэй вэ?"], s: [
      ["$2x − y − x \\f{dy}{dx} + 2y \\f{dy}{dx} = 0$", ["The minus sign applies to both parts of the product rule.", "Хасах тэмдэг үржвэрийн дүрмийн хоёр гишүүнд хоёуланд нь үйлчилнэ."]],
      ["$\\f{dy}{dx} = \\f{y − 2x}{2y − x}$", ["Factor and divide.", "Хаалтны өмнө гаргаад хуваана."]],
      ["$y = 2x → 3x^2 = 3 → (1, 2), (−1, −2)$", ["Horizontal: the top is $0$. Put $y = 2x$ back into the curve. The bottom isn’t $0$ at these points.", "Хэвтээ: хүртвэр $0$. $y = 2x$-ийг муруйн тэгшитгэлд орлуул. Эдгээр цэгт хуваарь $0$ биш."]],
      ["$x = 2y → 3y^2 = 3 → (2, 1), (−2, −1)$", ["Vertical: the bottom is $0$ and the top isn’t.", "Босоо: хуваарь $0$, хүртвэр $0$ биш."]] ] },
    { t: ["The second derivative", "Хоёрдугаар уламжлал"], q: ["For $y^2 − x^2 = 4$, find $\\f{d^2y}{dx^2}$ in terms of $y$.", "$y^2 − x^2 = 4$ бол $\\f{d^2y}{dx^2}$-ийг $y$-ээр илэрхийл."], s: [
      ["$2y \\f{dy}{dx} − 2x = 0 → \\f{dy}{dx} = \\f{x}{y}$", ["First derivative, as usual.", "Эхлээд нэгдүгээр уламжлал."]],
      ["$\\f{d^2y}{dx^2} = \\f{y − x \\f{dy}{dx}}{y^2}$", ["Quotient rule. Differentiating the $y$ on the bottom gives another $\\f{dy}{dx}$.", "Ноогдворын дүрэм. Хуваарийн $y$-ээс уламжлал авахад дахин $\\f{dy}{dx}$ гарна."]],
      ["$= \\f{y − \\f{x^2}{y}}{y^2} = \\f{y^2 − x^2}{y^3}$", ["Replace $\\f{dy}{dx}$ with $\\f{x}{y}$, then multiply top and bottom by $y$.", "$\\f{dy}{dx}$-ийн оронд $\\f{x}{y}$ тавьж, хүртвэр хуваарийг $y$-ээр үржүүл."]],
      ["$= \\f{4}{y^3}$", ["The original equation says $y^2 − x^2 = 4$. Always check whether the curve’s equation can simplify your answer.", "Анхны тэгшитгэлээр $y^2 − x^2 = 4$. Муруйн тэгшитгэл хариуг хялбарчлах эсэхийг үргэлж шалга."]] ] }
  ],
  mistakes: [
    ["$\\f{d}{dx} (y^2) = 2y$", "$2y \\f{dy}{dx}$", ["$y$ depends on $x$, so the chain rule adds a factor.", "$y$ нь $x$-ээс хамаардаг тул гинжин дүрмээр нэг үржигдэхүүн нэмэгдэнэ."]],
    ["$\\f{d}{dx} (xy) = \\f{dy}{dx}$", "$y + x \\f{dy}{dx}$", ["$xy$ is a product of two changing quantities.", "$xy$ бол өөрчлөгдөх хоёр хэмжигдэхүүний үржвэр."]],
    ["$x^2 + y^2 = 25 → 2x + 2y \\f{dy}{dx} = 25$", "$2x + 2y \\f{dy}{dx} = 0$", ["Differentiate the right side too.", "Баруун талаас ч бас уламжлал авна."]]
  ],
  exam: [
    ["A free-response part may give you $\\f{dy}{dx}$ and ask you to show that it is correct. Then your steps are the answer, so write each one.", "Нээлттэй асуултад $\\f{dy}{dx}$-ийг өгөөд зөв болохыг харуул гэж болно. Тэр үед алхмууд чинь өөрөө хариулт тул бүгдийг бич."],
    ["For a horizontal tangent, the point has to be on the curve. Finding $y = 2x$ isn’t enough. Substitute it back into the original equation.", "Хэвтээ шүргэгчийн цэг муруй дээр байх ёстой. $y = 2x$ гэж олох нь хангалтгүй, анхны тэгшитгэлд орлуул."],
    ["For a slope at one point, substitute the numbers right after differentiating and solve afterwards.", "Нэг цэг дээрх налалт асуувал уламжлал авмагцаа тоогоо орлуулж, дараа нь бод."]
  ],
  practice: [
    { q: "$\\f{d}{dx} (y^3) =$", o: ["$3y^2$", "$3y^2 \\f{dy}{dx}$", "$3y \\f{dy}{dx}$", "$y^3 \\f{dy}{dx}$"], a: 1, e: ["Power rule, then the chain rule factor $\\f{dy}{dx}$.", "Зэргийн дүрэм, дараа нь гинжин дүрмийн $\\f{dy}{dx}$ үржигдэхүүн."] },
    { q: ["What is the slope of $x^2 + 3y^2 = 12$ at $(3, 1)$?", "$x^2 + 3y^2 = 12$ муруйн $(3, 1)$ цэг дээрх налалт хэд вэ?"], o: ["$−1$", "$1$", "$−3$", "$−\\f{1}{3}$"], a: 0, e: ["$2x + 6y \\f{dy}{dx} = 0$, so $\\f{dy}{dx} = −\\f{x}{3y} = −1$.", "$2x + 6y \\f{dy}{dx} = 0$ тул $\\f{dy}{dx} = −\\f{x}{3y} = −1$."] },
    { q: ["If $xy + y = 8$, what is $\\f{dy}{dx}$ at $(1, 4)$?", "$xy + y = 8$ бол $(1, 4)$ цэг дээр $\\f{dy}{dx}$ хэд вэ?"], o: ["$4$", "$2$", "$−4$", "$−2$"], a: 3, e: ["$y + x \\f{dy}{dx} + \\f{dy}{dx} = 0$. At $(1, 4)$ this is $4 + 2 \\f{dy}{dx} = 0$.", "$y + x \\f{dy}{dx} + \\f{dy}{dx} = 0$. $(1, 4)$ дээр $4 + 2 \\f{dy}{dx} = 0$."] },
    { q: ["A curve has $\\f{dy}{dx} = \\f{3x}{y − 2}$. At which kind of point could its tangent be vertical?", "Муруйн $\\f{dy}{dx} = \\f{3x}{y − 2}$. Шүргэгч нь аль цэгт босоо байж болох вэ?"], o: [["where $x = 0$", "$x = 0$ үед"], ["where $y = 0$", "$y = 0$ үед"], ["where $y = 2$ and $x ≠ 0$", "$y = 2$, $x ≠ 0$ үед"], ["where $x = 2$", "$x = 2$ үед"]], a: 2, e: ["A vertical tangent needs the bottom to be $0$ while the top is not.", "Босоо шүргэгчид хуваарь $0$, хүртвэр $0$-ээс ялгаатай байх хэрэгтэй."] }
  ],
  related: ["chain-rule", "related-rates", "lhopitals-rule"]
},
{
  id: "lhopitals-rule", parent: "derivatives", also: "limits", lesson: 7, unit: 4,
  name: ["L’Hôpital’s rule", "Лопиталийн дүрэм"],
  line: ["When you get 0/0, compare the slopes.", "0/0 гарвал налалтуудыг харьцуул."],
  hook: ["Limits that give 0/0 or ∞/∞", "0/0 эсвэл ∞/∞ гардаг хязгаар"],
  title: ["L’Hôpital’s Rule: When You Can Use It, Examples, Practice", "Лопиталийн дүрэм: хэзээ хэрэглэх, жишээ, дасгал | AP Calculus"],
  desc: ["When L’Hôpital’s rule works, how to write it for full credit on the AP Calculus free response, four worked examples, and practice questions with answers.",
    "Лопиталийн дүрмийг хэзээ хэрэглэж болох, AP-ийн нээлттэй хариултад хэрхэн бичих, алхам алхмаар бодсон жишээ, хариутай дасгал. Монгол хэлээр."],
  lede: ["If plugging in gives $\\f{0}{0}$ or $\\f{∞}{∞}$, L’Hôpital’s rule lets you take the derivative of the top and the bottom separately, then try the limit again. If you get anything else, you can’t use it.",
    "Утгыг орлуулахад $\\f{0}{0}$ эсвэл $\\f{∞}{∞}$ гарвал Лопиталийн дүрмээр хүртвэр, хуваариас тус тусад нь уламжлал аваад хязгаарыг дахин бодно. Өөр юм гарвал энэ дүрмийг хэрэглэж болохгүй."],
  rule: ["$\\L{x→a} \\f{f(x)}{g(x)} = \\L{x→a} \\f{f′(x)}{g′(x)}$", ["Only when $f$ and $g$ both go to $0$, or both go to $±∞$, and the limit on the right exists or is $±∞$.", "Зөвхөн $f$, $g$ хоёул $0$ рүү, эсвэл хоёул $±∞$ рүү тэмүүлж, баруун талын хязгаар оршин байх буюу $±∞$ байхад л хүчинтэй."]],
  steps: [
    ["Find the limit of the top and the limit of the bottom, separately.", "Хүртвэр, хуваарийн хязгаарыг тус тусад нь ол."],
    ["Check that they are both $0$ or both infinite. If not, stop. The rule doesn’t apply.", "Хоёул $0$ эсвэл хоёул хязгааргүй эсэхийг шалга. Үгүй бол зогс, дүрэм хүчингүй."],
    ["Differentiate the top and the bottom separately. This is not the quotient rule.", "Хүртвэр, хуваариас тус тусад нь уламжлал ав. Энэ бол ноогдворын дүрэм биш."],
    ["Take the limit again. If it is still $\\f{0}{0}$ or $\\f{∞}{∞}$, repeat from step 1.", "Хязгаарыг дахин ол. Дахиад $\\f{0}{0}$ эсвэл $\\f{∞}{∞}$ гарвал 1-р алхмаас давт."]
  ],
  table: { h: ["Can I use it?", "Хэрэглэж болох уу?"], head: [["Limit", "Хязгаар"], ["Plugging in gives", "Орлуулахад"], ["What to do", "Яах вэ"]],
    rows: [
      ["$\\L{x→0} \\f{sin x}{x}$", "$\\f{0}{0}$", ["Use the rule", "Дүрмийг хэрэглэнэ"]],
      ["$\\L{x→∞} \\f{ln x}{x}$", "$\\f{∞}{∞}$", ["Use the rule", "Дүрмийг хэрэглэнэ"]],
      ["$\\L{x→0} \\f{x + 1}{cos x}$", "$\\f{1}{1}$", ["Don’t. The limit is $1$", "Болохгүй. Хязгаар нь $1$"]],
      ["$\\L{x→0^+} x ln x$", "$0 · (−∞)$", ["Rewrite as a fraction first", "Эхлээд бутархай болгож бич"]]
    ] },
  examples: [
    { t: ["The form 0/0", "0/0 хэлбэр"], q: ["Find $\\L{x→1} \\f{ln x}{x − 1}$.", "$\\L{x→1} \\f{ln x}{x − 1}$ хязгаарыг ол."], s: [
      ["$\\L{x→1} ln x = 0,  \\L{x→1} (x − 1) = 0$", ["Both limits are $0$, so the rule applies.", "Хоёр хязгаар $0$ тул дүрмийг хэрэглэж болно."]],
      ["$\\L{x→1} \\f{ln x}{x − 1} = \\L{x→1} \\f{1/x}{1}$", ["Differentiate the top and bottom separately.", "Хүртвэр, хуваариас тус тусад нь уламжлал ав."]],
      ["$= 1$", ["Now plugging in works.", "Одоо шууд орлуулж болно."]] ] },
    { t: ["Using it twice", "Хоёр удаа хэрэглэх"], q: ["Find $\\L{x→∞} \\f{x^2}{e^x}$.", "$\\L{x→∞} \\f{x^2}{e^x}$ хязгаарыг ол."], s: [
      ["$\\L{x→∞} \\f{x^2}{e^x} = \\L{x→∞} \\f{2x}{e^x}$", ["Top and bottom both go to $∞$. After one step they still do.", "Хүртвэр, хуваарь хоёул $∞$ рүү тэмүүлнэ. Нэг алхмын дараа ч мөн адил."]],
      ["$= \\L{x→∞} \\f{2}{e^x}$", ["It is $\\f{∞}{∞}$ again, so apply the rule once more.", "Дахиад $\\f{∞}{∞}$ тул дүрмийг дахин хэрэглэнэ."]],
      ["$= 0$", ["The top is fixed and the bottom grows without bound. Exponentials beat every power of $x$.", "Хүртвэр тогтмол, хуваарь хязгааргүй өснө. Илтгэгч функц $x$-ийн ямар ч зэргээс хурдан өснө."]] ] },
    { t: ["An unknown function", "Томьёо нь өгөгдөөгүй функц"], q: ["$f′$ is continuous, $f(2) = 0$ and $f′(2) = 6$. Find $\\L{x→2} \\f{f(x)}{x^2 − 4}$.", "$f′$ тасралтгүй, $f(2) = 0$, $f′(2) = 6$ бол $\\L{x→2} \\f{f(x)}{x^2 − 4}$ хязгаарыг ол."], s: [
      ["$\\L{x→2} f(x) = f(2) = 0,  \\L{x→2} (x^2 − 4) = 0$", ["$f$ is differentiable, so it is continuous, so its limit is $f(2)$.", "$f$ дифференциалчлагдах тул тасралтгүй, иймд хязгаар нь $f(2)$."]],
      ["$= \\L{x→2} \\f{f′(x)}{2x}$", ["You don’t need a formula for $f$, only $f′(2)$.", "$f$-ийн томьёо хэрэггүй, $f′(2)$ л хангалттай."]],
      ["$= \\f{f′(2)}{4} = \\f{6}{4} = \\f{3}{2}$", ["This is a common free-response style: the values come from a table, a graph or an earlier part.", "Нээлттэй асуултын түгээмэл хэлбэр: утгуудыг хүснэгт, график эсвэл өмнөх хэсгээс авна."]] ] },
    { t: ["A product, rewritten", "Үржвэрийг бутархай болгох"], q: ["Find $\\L{x→0^+} x ln x$.", "$\\L{x→0^+} x ln x$ хязгаарыг ол."], s: [
      ["$x ln x = \\f{ln x}{1/x}$", ["$0 · (−∞)$ isn’t a form the rule accepts. As a fraction it becomes $\\f{−∞}{∞}$.", "$0 · (−∞)$ хэлбэрт дүрмийг шууд хэрэглэхгүй. Бутархай болговол $\\f{−∞}{∞}$ болно."]],
      ["$\\L{x→0^+} \\f{1/x}{−1/x^2}$", ["Differentiate the top and the bottom.", "Хүртвэр, хуваариас уламжлал ав."]],
      ["$= \\L{x→0^+} (−x) = 0$", ["Simplify before you plug in.", "Орлуулахаасаа өмнө хялбарчил."]] ] }
  ],
  mistakes: [
    [["Using the quotient rule on $\\f{f}{g}$", "$\\f{f}{g}$-д ноогдворын дүрэм хэрэглэх"], "$\\f{f′}{g′}$", ["The top and the bottom each get their own derivative.", "Хүртвэр, хуваарь тус бүр өөрийн уламжлалтай."]],
    ["$\\L{x→0} \\f{x + 1}{cos x} = \\L{x→0} \\f{1}{−sin x}$", "$\\f{0 + 1}{cos 0} = 1$", ["The form is $\\f{1}{1}$, so just plug in. The rule gives a wrong answer here.", "$\\f{1}{1}$ хэлбэр тул шууд орлуулна. Энд дүрмийг хэрэглэвэл буруу хариу гарна."]],
    ["$\\L{x→1} \\f{ln x}{x − 1} = \\f{0}{0}$", ["Write two separate limits, each equal to $0$", "Тус бүр нь $0$-тэй тэнцүү хоёр хязгаар бич"], ["$\\f{0}{0}$ isn’t a number, so a limit can’t equal it.", "$\\f{0}{0}$ бол тоо биш тул хязгаар түүнтэй тэнцэж чадахгүй."]]
  ],
  exam: [
    ["On free response, show the two limits first. A safe pattern is: “$\\L{x→a} f(x) = 0$ and $\\L{x→a} g(x) = 0$, so by L’Hôpital’s rule …”", "Нээлттэй хариултад эхлээд хоёр хязгаараа харуул. Найдвартай загвар: “$\\L{x→a} f(x) = 0$ ба $\\L{x→a} g(x) = 0$ тул Лопиталийн дүрмээр …”"],
    ["Keep writing $lim$ until the step where you actually plug in.", "Утгыг орлуулах алхам хүртлээ $lim$ тэмдгийг бичсээр бай."],
    ["The course names only the forms $\\f{0}{0}$ and $\\f{∞}{∞}$. Example 4 is good to know, but it is less likely on the exam.", "AP хөтөлбөрт зөвхөн $\\f{0}{0}$, $\\f{∞}{∞}$ хэлбэрийг нэрлэсэн. 4-р жишээг мэдэхэд илүүдэхгүй ч шалгалтад гарах магадлал бага."],
    ["Sometimes factoring is faster. $\\L{x→3} \\f{x^2 − 9}{x − 3}$ takes one line either way.", "Заримдаа үржигдэхүүнд задлах нь хурдан. $\\L{x→3} \\f{x^2 − 9}{x − 3}$-ийг аль ч аргаар нэг мөрөнд бодно."]
  ],
  practice: [
    { q: "$\\L{x→0} \\f{sin 5x}{3x} =$", o: ["$0$", "$\\f{3}{5}$", "$\\f{5}{3}$", ["does not exist", "оршин байхгүй"]], a: 2, e: ["The form is $\\f{0}{0}$. Differentiate to get $\\f{5 cos 5x}{3}$, which goes to $\\f{5}{3}$.", "$\\f{0}{0}$ хэлбэр. Уламжлал авбал $\\f{5 cos 5x}{3}$ болж $\\f{5}{3}$ руу тэмүүлнэ."] },
    { q: "$\\L{x→0} \\f{e^{3x} − 1}{sin x} =$", o: ["$3$", "$1$", "$0$", "$\\f{1}{3}$"], a: 0, e: ["The form is $\\f{0}{0}$. $\\f{3e^{3x}}{cos x}$ goes to $\\f{3}{1}$.", "$\\f{0}{0}$ хэлбэр. $\\f{3e^{3x}}{cos x}$ нь $\\f{3}{1}$ рүү тэмүүлнэ."] },
    { q: "$\\L{x→∞} \\f{ln x}{\\r{x}} =$", o: ["$∞$", "$2$", "$\\f{1}{2}$", "$0$"], a: 3, e: ["$\\f{1/x}{1/(2\\r{x})} = \\f{2}{\\r{x}}$, which goes to $0$. Logarithms grow more slowly than any positive power of $x$.", "$\\f{1/x}{1/(2\\r{x})} = \\f{2}{\\r{x}}$ нь $0$ рүү тэмүүлнэ. Логарифм $x$-ийн аливаа эерэг зэргээс удаан өснө."] },
    { q: ["For which limit does L’Hôpital’s rule NOT apply?", "Аль хязгаарт Лопиталийн дүрмийг хэрэглэж БОЛОХГҮЙ вэ?"], o: ["$\\L{x→1} \\f{x^2 − 1}{x − 1}$", "$\\L{x→0} \\f{cos x}{x + 1}$", "$\\L{x→∞} \\f{e^x}{x}$", "$\\L{x→0} \\f{sin x}{x}$"], a: 1, e: ["Plugging in gives $\\f{1}{1}$, so that limit is simply $1$. The others are $\\f{0}{0}$ or $\\f{∞}{∞}$.", "Орлуулбал $\\f{1}{1}$ тул хязгаар нь шууд $1$. Бусад нь $\\f{0}{0}$ эсвэл $\\f{∞}{∞}$."] }
  ],
  related: ["continuity", "chain-rule", "convergence-tests"]
},
{
  id: "related-rates", parent: "applications", lesson: 2, unit: 4,
  name: ["Related rates", "Холбоот хурд"],
  line: ["When two things are linked, their rates are linked too.", "Хоёр хэмжигдэхүүн холбоотой бол хурдууд нь ч холбоотой."],
  pics: true,
  hook: ["Cones, cars, shadows and rockets", "Конус, машин, сүүдэр, пуужин"],
  title: ["Related Rates: How to Set Up and Solve Problems (AP Calculus)", "Холбоот хурд: бодлого зохиох, бодох арга, дасгал | AP Calculus"],
  desc: ["How to solve related rates problems: a method that works every time, and full solutions for the cone, two cars, shadow and rising rocket problems, plus practice with answers.",
    "Холбоот хурдны бодлогыг хэрхэн бодох вэ: үргэлж ажилладаг арга, конус, хоёр машин, сүүдэр, пуужингийн бодлогын бүрэн бодолт, хариутай дасгал. AP Calculus."],
  lede: ["In a related rates problem, two quantities change together, you know how fast one is changing, and you want the other. Write one equation that connects the quantities, differentiate it with respect to time, and only then put the numbers in.",
    "Холбоот хурдны бодлогод хоёр хэмжигдэхүүн хамт өөрчлөгдөнө. Нэгнийх нь хурд мэдэгдэж байгаа, нөгөөгийнхийг олно. Хэмжигдэхүүнүүдийг холбосон нэг тэгшитгэл бичиж, хугацаагаар уламжлал аваад, зөвхөн дараа нь тоогоо орлуулна."],
  rule: ["$\\f{dA}{dt} = \\f{dA}{dr} · \\f{dr}{dt}$", ["Every quantity depends on time $t$, so the chain rule puts a rate on each one.", "Хэмжигдэхүүн бүр $t$ хугацаанаас хамаардаг тул гинжин дүрмээр тус бүрд нь хурд гарч ирнэ."]],
  steps: [
    ["Draw it. Label everything that changes with a letter, and use a number only for what never changes.", "Зураг зур. Өөрчлөгдөж байгаа бүхнийг үсгээр тэмдэглэ. Огт өөрчлөгдөхгүй зүйлд л тоо бич."],
    ["Write the rate you know and the rate you want, such as $\\f{dV}{dt} = 8$, $\\f{dh}{dt} = ?$", "Мэдэгдэж буй ба олох хурдаа бич, жишээ нь $\\f{dV}{dt} = 8$, $\\f{dh}{dt} = ?$"],
    ["Find one equation linking the quantities. If there is an extra variable, remove it with similar triangles.", "Хэмжигдэхүүнүүдийг холбосон нэг тэгшитгэл ол. Илүү хувьсагч байвал төсөөтэй гурвалжнаар зайлуул."],
    ["Differentiate both sides with respect to $t$.", "Хоёр талаас $t$-ээр уламжлал ав."],
    ["Substitute the values at that moment, solve, and give units.", "Тухайн агшны утгуудыг орлуулж бодоод нэгжтэй нь бич."]
  ],
  table: { h: ["Which equation do I need?", "Ямар тэгшитгэл хэрэгтэй вэ?"], head: [["The problem mentions", "Бодлогод байгаа зүйл"], ["Start from", "Эхлэх тэгшитгэл"]],
    rows: [
      [["Ladder, two cars, distance between things", "Шат, хоёр машин, хоорондын зай"], "$x^2 + y^2 = z^2$"],
      [["Cone or funnel", "Конус, юүлүүр"], ["$V = \\f{1}{3}πr^2 h$ and similar triangles", "$V = \\f{1}{3}πr^2 h$ ба төсөөтэй гурвалжин"]],
      [["Balloon, sphere", "Бөмбөлөг"], "$V = \\f{4}{3}πr^3$"],
      [["Shadow, street lamp", "Сүүдэр, гудамжны гэрэл"], ["Similar triangles", "Төсөөтэй гурвалжин"]],
      [["Angle of a camera or of someone looking up", "Камерын эсвэл дээш харах өнцөг"], "$tan θ = \\f{y}{x}$"]
    ] },
  examples: [
    { t: ["Filling a cone", "Конус дүүргэх"], q: ["An upside-down cone is 10 cm tall with a top radius of 5 cm. Water pours in at 8 cm³/s. How fast is the water level rising when the water is 4 cm deep?", "Оройгоороо доош харсан конусын өндөр 10 см, дээд радиус 5 см. Ус 8 см³/с хурдтай орно. Усны гүн 4 см байх үед түвшин ямар хурдтай өсөж байна вэ?"], s: [
      ["$\\f{r}{h} = \\f{5}{10}  →  r = \\f{h}{2}$", ["Similar triangles remove $r$. You know nothing about $\\f{dr}{dt}$, so you don’t want it in the equation.", "Төсөөтэй гурвалжнаар $r$-ийг зайлуулна. $\\f{dr}{dt}$ мэдэгдэхгүй тул тэгшитгэлд хэрэггүй."]],
      ["$V = \\f{1}{3}π(\\f{h}{2})^2 h = \\f{π}{12} h^3$", ["Now the volume depends only on $h$.", "Одоо эзлэхүүн зөвхөн $h$-ээс хамаарна."]],
      ["$\\f{dV}{dt} = \\f{π}{4} h^2 \\f{dh}{dt}$", ["Differentiate with respect to $t$.", "$t$-ээр уламжлал ав."]],
      ["$8 = \\f{π}{4}(16) \\f{dh}{dt}  →  \\f{dh}{dt} = \\f{2}{π} ≈ 0.637 \\t{ cm/s}$", ["Substitute $h = 4$ only now.", "$h = 4$-ийг зөвхөн одоо орлуулна."]] ] },
    { t: ["Two cars", "Хоёр машин"], q: ["Two cars leave the same crossroads at the same time. One drives north at 60 km/h, the other east at 80 km/h. How fast is the distance between them growing after half an hour?", "Хоёр машин нэг уулзвараас зэрэг хөдлөв. Нэг нь хойшоо 60 км/ц, нөгөө нь зүүн тийш 80 км/ц хурдтай. Хагас цагийн дараа хоорондын зай ямар хурдтай нэмэгдэж байна вэ?"], s: [
      ["$x^2 + y^2 = z^2$", ["$x$ is east, $y$ is north, $z$ is the distance between the cars.", "$x$ зүүн тийш, $y$ хойш, $z$ нь хоорондын зай."]],
      ["$2x \\f{dx}{dt} + 2y \\f{dy}{dt} = 2z \\f{dz}{dt}$", ["All three sides change, so each one gets a rate.", "Гурван тал бүгд өөрчлөгдөх тул тус бүр хурдтай."]],
      ["$x = 40,  y = 30,  z = 50$", ["After 0.5 h. Find $z$ from the first equation.", "0.5 цагийн дараа. $z$-ийг эхний тэгшитгэлээс ол."]],
      ["$\\f{dz}{dt} = \\f{40(80) + 30(60)}{50} = 100 \\t{ km/h}$", ["The $2$s cancel.", "$2$-ууд хураагдана."]] ] },
    { t: ["A shadow", "Сүүдэр"], q: ["A 2 m tall person walks away from a 6 m lamp post at 1.5 m/s. How fast is the shadow getting longer? How fast is its tip moving?", "2 м өндөр хүн 6 м өндөр гэрлийн шонгоос 1.5 м/с хурдтай холдож байна. Сүүдэр ямар хурдтай уртсаж байна вэ? Сүүдрийн үзүүр ямар хурдтай хөдөлж байна вэ?"], s: [
      ["$\\f{s}{2} = \\f{x + s}{6}$", ["$x$ is the distance to the post and $s$ is the shadow. The small and large triangles are similar.", "$x$ нь шон хүртэлх зай, $s$ нь сүүдэр. Бага, том гурвалжин төсөөтэй."]],
      ["$6s = 2x + 2s  →  s = \\f{x}{2}$", ["Simplify before differentiating.", "Уламжлал авахаасаа өмнө хялбарчил."]],
      ["$\\f{ds}{dt} = \\f{1}{2}(1.5) = 0.75 \\t{ m/s}$", ["The shadow’s length.", "Сүүдрийн урт."]],
      ["$\\f{d}{dt}(x + s) = 1.5 + 0.75 = 2.25 \\t{ m/s}$", ["The tip is at distance $x + s$ from the post. Read carefully which one the question asks for.", "Үзүүр нь шонгоос $x + s$ зайд байна. Асуулт алийг нь асууж байгааг анхааралтай унш."]] ] },
    { t: ["A changing angle", "Өөрчлөгдөх өнцөг"], q: ["A camera sits 100 m from a launch pad. A rocket rises straight up at 20 m/s. How fast is the camera’s angle increasing when the rocket is 100 m high?", "Камер хөөргөх талбайгаас 100 м зайд байна. Пуужин эгц дээш 20 м/с хурдтай хөөрнө. Пуужин 100 м өндөрт байхад камерын өнцөг ямар хурдтай нэмэгдэж байна вэ?"], s: [
      ["$tan θ = \\f{h}{100}$", ["The 100 m never changes, so it can go in as a number.", "100 м огт өөрчлөгдөхгүй тул тоогоор нь бичиж болно."]],
      ["$sec^2 θ · \\f{dθ}{dt} = \\f{1}{100} · \\f{dh}{dt}$", ["Differentiate with respect to $t$.", "$t$-ээр уламжлал ав."]],
      ["$h = 100  →  θ = \\f{π}{4}  →  sec^2 θ = 2$", ["Use the triangle at that moment.", "Тухайн агшны гурвалжныг ашигла."]],
      ["$\\f{dθ}{dt} = \\f{20}{100 · 2} = 0.1 \\t{ rad/s}$", ["Calculus with trig functions always uses radians.", "Тригонометр функцийн уламжлалд өнцөг үргэлж радианаар байна."]] ] }
  ],
  mistakes: [
    [["Writing $h = 4$ in the equation before differentiating", "Уламжлал авахаасаа өмнө $h = 4$ гэж орлуулах"], ["Differentiate first, substitute after", "Эхлээд уламжлал ав, дараа нь орлуул"], ["A number has derivative $0$, so the rate you want disappears.", "Тооны уламжлал $0$ тул олох хурд чинь алга болно."]],
    [["Using a positive rate for something that shrinks", "Багасаж буй хэмжигдэхүүнд эерэг хурд бичих"], ["Decreasing means negative, like $\\f{dV}{dt} = −3$", "Багасвал сөрөг, жишээ нь $\\f{dV}{dt} = −3$"], ["“Leaking”, “falling” and “melting” all mean a minus sign.", "“Гоожих”, “унах”, “хайлах” гэвэл хасах тэмдэгтэй."]],
    [["Leaving both $r$ and $h$ in a cone problem", "Конусын бодлогод $r$, $h$ хоёуланг үлдээх"], ["Replace one using similar triangles", "Төсөөтэй гурвалжнаар нэгийг нь орлуул"], ["Otherwise you end up with two unknown rates.", "Үгүй бол хоёр үл мэдэгдэх хурд гарна."]]
  ],
  exam: [
    ["Points are usually given for the differentiated equation, for the substitution, and for the answer with units, so show all three.", "Ихэвчлэн уламжлал авсан тэгшитгэл, орлуулга, нэгжтэй хариу тус бүрд оноо өгдөг тул гурвууланг нь бич."],
    ["The question may ask whether a quantity is increasing or decreasing. Answer with the sign of its rate and say why.", "Хэмжигдэхүүн өсөж байна уу, буурч байна уу гэж асууж болно. Хурдных нь тэмдгээр хариулж, шалтгаанаа бич."],
    ["The final answer describes one moment. “When the depth is 4 cm, the water level is rising at 0.637 cm/s” is a complete sentence.", "Эцсийн хариу нэг агшныг л илэрхийлнэ. “Гүн 4 см байх үед усны түвшин 0.637 см/с хурдтай өсөж байна” гэвэл бүрэн хариулт болно."]
  ],
  practice: [
    { q: ["A circle’s radius grows at 3 cm/s. How fast is the area growing when the radius is 5 cm?", "Тойргийн радиус 3 см/с хурдтай өснө. Радиус 5 см байхад талбай ямар хурдтай өсөж байна вэ?"], o: ["$10π \\t{ cm²/s}$", "$30π \\t{ cm²/s}$", "$15π \\t{ cm²/s}$", "$75π \\t{ cm²/s}$"], a: 1, e: ["$\\f{dA}{dt} = 2πr \\f{dr}{dt} = 2π(5)(3) = 30π$.", "$\\f{dA}{dt} = 2πr \\f{dr}{dt} = 2π(5)(3) = 30π$."] },
    { q: ["Each edge of a cube shrinks at 2 cm/s. What is $\\f{dV}{dt}$ when the edge is 4 cm?", "Кубын ирмэг бүр 2 см/с хурдтай багасна. Ирмэг 4 см байхад $\\f{dV}{dt}$ хэд вэ?"], o: ["$96 \\t{ cm³/s}$", "$−24 \\t{ cm³/s}$", "$−48 \\t{ cm³/s}$", "$−96 \\t{ cm³/s}$"], a: 3, e: ["$\\f{dV}{dt} = 3s^2 \\f{ds}{dt} = 3(16)(−2) = −96$. Shrinking makes the rate negative.", "$\\f{dV}{dt} = 3s^2 \\f{ds}{dt} = 3(16)(−2) = −96$. Багасаж байгаа тул хурд сөрөг."] },
    { q: ["$x^2 + y^2 = 100$ and $\\f{dx}{dt} = 4$. What is $\\f{dy}{dt}$ when $x = 6$ and $y = 8$?", "$x^2 + y^2 = 100$ ба $\\f{dx}{dt} = 4$. $x = 6$, $y = 8$ үед $\\f{dy}{dt}$ хэд вэ?"], o: ["$−3$", "$3$", "$−4$", "$−\\f{16}{3}$"], a: 0, e: ["$2x \\f{dx}{dt} + 2y \\f{dy}{dt} = 0$, so $\\f{dy}{dt} = −\\f{6(4)}{8} = −3$.", "$2x \\f{dx}{dt} + 2y \\f{dy}{dt} = 0$ тул $\\f{dy}{dt} = −\\f{6(4)}{8} = −3$."] },
    { q: ["$xy = 12$ and $\\f{dx}{dt} = 2$. What is $\\f{dy}{dt}$ when $x = 3$?", "$xy = 12$ ба $\\f{dx}{dt} = 2$. $x = 3$ үед $\\f{dy}{dt}$ хэд вэ?"], o: ["$\\f{8}{3}$", "$−2$", "$−\\f{8}{3}$", "$−6$"], a: 2, e: ["When $x = 3$, $y = 4$. The product rule gives $\\f{dx}{dt} y + x \\f{dy}{dt} = 0$, so $8 + 3 \\f{dy}{dt} = 0$.", "$x = 3$ үед $y = 4$. Үржвэрийн дүрмээр $\\f{dx}{dt} y + x \\f{dy}{dt} = 0$ тул $8 + 3 \\f{dy}{dt} = 0$."] }
  ],
  related: ["implicit-differentiation", "chain-rule", "optimization"]
},
{
  id: "optimization", parent: "applications", lesson: 6, unit: 5,
  name: ["Optimization", "Оновчлол"],
  line: ["At the top of the curve, the slope is 0.", "Муруйн оройд налалт 0 байна."],
  pics: true,
  hook: ["Biggest volume, least material, closest point", "Хамгийн их эзлэхүүн, хамгийн бага материал"],
  title: ["Optimization Problems in Calculus: Steps, Examples, Practice", "Оновчлолын бодлого: алхам, бодсон жишээ, дасгал | AP Calculus"],
  desc: ["How to solve optimization problems in AP Calculus: writing the function, finding the maximum or minimum, and justifying it. Box, can and closest point examples, with practice.",
    "Оновчлолын бодлогыг хэрхэн бодох вэ: функцээ бичих, максимум, минимумыг олох, үндэслэх. Хайрцаг, лааз, хамгийн ойр цэгийн бодлого, хариутай дасгал. AP Calculus."],
  lede: ["Optimization means finding the biggest or smallest value of something: most volume, least material, shortest distance. Write that quantity as a function of one variable, find where its derivative is $0$, then prove you found a maximum or a minimum.",
    "Оновчлол гэдэг нь ямар нэг зүйлийн хамгийн их эсвэл хамгийн бага утгыг олох: хамгийн их эзлэхүүн, хамгийн бага материал, хамгийн богино зай. Тэр хэмжигдэхүүнээ нэг хувьсагчийн функц болгож бичээд, уламжлал нь $0$ болох цэгийг олж, максимум эсвэл минимум гэдгээ батална."],
  rule: ["$f′(x) = 0  \\t{ → }  \\t{compare } f \\t{ at the critical points and endpoints}$", ["On a closed interval, the absolute maximum and minimum are always at a critical point or an endpoint. This is called the candidates test.", "Битүү завсарт функцийн хамгийн их, хамгийн бага утга үргэлж критик цэг эсвэл төгсгөлийн цэгт байна."]],
  ruleMn: "$f′(x) = 0  \\t{ → }  \\t{критик цэг ба төгсгөлүүд дээрх } f \\t{-ийг харьцуул}$",
  steps: [
    ["Decide what must be biggest or smallest, and write a formula for it.", "Юуг хамгийн их эсвэл хамгийн бага болгохоо тодорхойлж, томьёог нь бич."],
    ["Use the other information (the constraint) to get down to one variable.", "Бусад нөхцөлийг ашиглан нэг хувьсагчтай болго."],
    ["Write the domain. Lengths can’t be negative.", "Тодорхойлогдох мужийг бич. Урт сөрөг байж болохгүй."],
    ["Solve $f′(x) = 0$, and check where $f′$ doesn’t exist.", "$f′(x) = 0$ тэгшитгэлийг бодож, $f′$ оршин байхгүй цэгийг шалга."],
    ["Justify that it is the maximum or minimum, then answer the actual question.", "Максимум эсвэл минимум гэдгээ үндэслээд, асуусан зүйлд нь хариул."]
  ],
  table: { h: ["Three ways to justify your answer", "Хариугаа үндэслэх гурван арга"], head: [["Situation", "Нөхцөл"], ["What to write", "Юу бичих вэ"]],
    rows: [
      [["Closed interval $[a, b]$", "Битүү завсар $[a, b]$"], ["Compare $f$ at every critical point and at both endpoints", "Бүх критик цэг, хоёр төгсгөл дээрх $f$-ийн утгыг харьцуул"]],
      [["One critical point, any interval", "Нэг критик цэгтэй, дурын завсар"], ["$f′$ changes from positive to negative there, and nowhere else, so it is the absolute maximum", "$f′$ зөвхөн тэнд эерэгээс сөрөг болж байгаа тул хамгийн их утга"]],
      [["One critical point, and $f″$ is easy", "Нэг критик цэгтэй, $f″$ амархан"], ["$f″ > 0$ on the whole domain, so it is the absolute minimum ($f″ < 0$ for a maximum)", "Бүх муж дээр $f″ > 0$ тул хамгийн бага утга ($f″ < 0$ бол хамгийн их)"]]
    ] },
  examples: [
    { t: ["The open box", "Таггүй хайрцаг"], q: ["You cut equal squares from the corners of a 12 cm by 12 cm sheet and fold up the sides. What is the largest possible volume?", "12 см × 12 см хуудасны булангуудаас ижил квадрат тайрч, хажууг нь нугалж таггүй хайрцаг хийв. Хамгийн их эзлэхүүн хэд вэ?"], s: [
      ["$V(x) = x(12 − 2x)^2,  0 < x < 6$", ["$x$ is the side of each cut square. Two cuts come off every side of the sheet.", "$x$ нь тайрсан квадратын тал. Хуудасны тал бүрээс хоёр удаа хасагдана."]],
      ["$V′(x) = (12 − 2x)^2 − 4x(12 − 2x) = (12 − 2x)(12 − 6x)$", ["Product rule, then factor. Factoring is easier than expanding.", "Үржвэрийн дүрэм, дараа нь үржигдэхүүнд задал. Хаалт нээснээс амар."]],
      ["$x = 2  \\t{ (} x = 6 \\t{ is not in the domain)}$", ["$V′$ changes from positive to negative at $x = 2$, the only critical point, so this is the absolute maximum.", "$x = 6$ нь мужид орохгүй. Цорын ганц критик цэг $x = 2$ дээр $V′$ эерэгээс сөрөг болох тул энэ нь хамгийн их утга."], "$x = 2$"],
      ["$V(2) = 2 · 8^2 = 128 \\t{ cm³}$", ["The question asks for the volume, not for $x$.", "Асуулт $x$-ийг биш, эзлэхүүнийг асуусан."]] ] },
    { t: ["The cheapest can", "Хамгийн бага материалтай лааз"], q: ["A closed can must hold $54π$ cm³. Which radius and height use the least metal?", "Битүү лааз $54π$ см³ багтаамжтай байх ёстой. Ямар радиус, өндөртэй бол хамгийн бага төмөр орох вэ?"], s: [
      ["$S = 2πr^2 + 2πrh$", ["The surface area is what you want to minimize. It has two variables.", "Гадаргуугийн талбайг хамгийн бага болгоно. Хоёр хувьсагчтай байна."]],
      ["$πr^2 h = 54π  →  h = \\f{54}{r^2}$", ["The fixed volume is the constraint.", "Тогтмол эзлэхүүн нь нөхцөл болно."]],
      ["$S(r) = 2πr^2 + \\f{108π}{r},  r > 0$", ["Now there is one variable.", "Одоо нэг хувьсагчтай боллоо."]],
      ["$S′(r) = 4πr − \\f{108π}{r^2} = 0  →  r^3 = 27  →  r = 3$", ["$S″(r) = 4π + \\f{216π}{r^3} > 0$ for every $r > 0$, so this is the absolute minimum.", "Бүх $r > 0$ үед $S″(r) = 4π + \\f{216π}{r^3} > 0$ тул энэ нь хамгийн бага утга."]],
      ["$r = 3 \\t{ cm},  h = 6 \\t{ cm}$", ["The best can is as tall as it is wide.", "Хамгийн хэмнэлттэй лаазны өндөр нь диаметртэйгээ тэнцүү."]] ] },
    { t: ["The closest point", "Хамгийн ойр цэг"], q: ["Which point on $y = \\r{x}$ is closest to $(4, 0)$?", "$y = \\r{x}$ муруйн аль цэг $(4, 0)$ цэгт хамгийн ойр вэ?"], s: [
      ["$D^2 = (x − 4)^2 + (\\r{x})^2 = (x − 4)^2 + x$", ["Minimize the square of the distance. The smallest $D^2$ and the smallest $D$ are at the same point, and there is no root to differentiate.", "Зайн квадратыг хамгийн бага болго. $D^2$ ба $D$ нэг цэгт хамгийн бага байх бөгөөд язгуураас уламжлал авах шаардлагагүй."]],
      ["$2(x − 4) + 1 = 0  →  x = \\f{7}{2}$", ["The second derivative is $2 > 0$, so this is the minimum.", "Хоёрдугаар уламжлал $2 > 0$ тул минимум."]],
      ["$(\\f{7}{2}, \\r{\\f{7}{2}})$", ["The question asks for a point, so give both coordinates.", "Цэг асуусан тул хоёр координатыг нь бич."]] ] },
    { t: ["When the endpoint wins", "Төгсгөлийн цэг дээр байх үед"], q: ["Find the absolute maximum and minimum of $f(x) = x^3 − 6x^2 + 9x + 1$ on $[0, 5]$.", "$f(x) = x^3 − 6x^2 + 9x + 1$ функцийн $[0, 5]$ дээрх хамгийн их, хамгийн бага утгыг ол."], s: [
      ["$f′(x) = 3x^2 − 12x + 9 = 3(x − 1)(x − 3)$", ["The critical points are $x = 1$ and $x = 3$.", "Критик цэгүүд $x = 1$, $x = 3$."]],
      ["$f(0) = 1,  f(1) = 5,  f(3) = 1,  f(5) = 21$", ["List every candidate, including both endpoints.", "Хоёр төгсгөлийг оруулаад бүх боломжит цэгийг жагсаа."]],
      ["$\\t{max } 21 \\t{ at } x = 5 \\t{; min } 1 \\t{ at } x = 0, 3$", ["$f(1) = 5$ is only a local maximum. If you skip the endpoints, you get the wrong answer.", "$f(1) = 5$ нь зөвхөн орон нутгийн максимум. Төгсгөлийн цэгийг орхивол буруу хариу гарна."], "$x = 5 \\t{ үед хамгийн их } 21 \\t{; } x = 0, 3 \\t{ үед хамгийн бага } 1$"] ] }
  ],
  mistakes: [
    [["Differentiating while there are still two variables", "Хоёр хувьсагчтай байхад уламжлал авах"], ["Use the constraint first", "Эхлээд нөхцөлөө ашигла"], ["$S = 2πr^2 + 2πrh$ can’t be minimized until $h$ is written using $r$.", "$h$-ийг $r$-ээр илэрхийлэхээс нааш $S = 2πr^2 + 2πrh$-ийг хамгийн бага болгож чадахгүй."]],
    [["Stopping at “$f′(x) = 0$, so it’s the maximum”", "“$f′(x) = 0$ тул максимум” гээд зогсох"], ["Add a justification from the table above", "Дээрх хүснэгтээс нэг үндэслэл нэм"], ["$f′ = 0$ also happens at minimums and at flat points.", "$f′ = 0$ нь минимум дээр ч, тэгш цэг дээр ч байдаг."]],
    [["Giving $x$ when the question asks for the area", "Талбай асуухад $x$-ийг бичих"], ["Read the last sentence of the question again", "Асуултын сүүлчийн өгүүлбэрийг дахин унш"], ["Finding $x$ is usually the second to last step.", "$x$-ийг олох нь ихэвчлэн сүүлээсээ хоёр дахь алхам."]]
  ],
  exam: [
    ["The justification earns its own point. Checking only near the critical point shows a local maximum, and an absolute maximum needs more.", "Үндэслэл тусдаа оноотой. Зөвхөн критик цэгийн орчмыг шалгавал орон нутгийн максимум л батлагдана. Хамгийн их утгад үүнээс илүү хэрэгтэй."],
    ["In a calculator question, you can solve $f′(x) = 0$ on the calculator. Write the equation you are solving, and give the answer to three decimal places.", "Тооны машинтай асуултад $f′(x) = 0$-ийг машинаар бодож болно. Бодож буй тэгшитгэлээ бичээд хариугаа аравтын гурван оронтой өг."],
    ["The function isn’t always a shape. It can be a rate problem, such as “when is the amount of water in the tank greatest?”, and the method is the same.", "Функц үргэлж геометр дүрс байдаггүй. “Савны ус хэзээ хамгийн их вэ?” гэсэн хурдны бодлого ч байж болно. Арга нь адилхан."]
  ],
  practice: [
    { q: ["Two positive numbers add up to 20. What is their largest possible product?", "Хоёр эерэг тооны нийлбэр 20. Үржвэрийн хамгийн их утга хэд вэ?"], o: ["$75$", "$96$", "$100$", "$200$"], a: 2, e: ["$P = x(20 − x)$ and $P′ = 20 − 2x = 0$ at $x = 10$. $P″ = −2 < 0$, so the maximum is $100$.", "$P = x(20 − x)$, $P′ = 20 − 2x = 0$ эндээс $x = 10$. $P″ = −2 < 0$ тул хамгийн их утга $100$."] },
    { q: ["A rectangle has its base on the $x$-axis and its two top corners on $y = 12 − x^2$. What is its largest area?", "Тэгш өнцөгтийн суурь $x$ тэнхлэг дээр, дээд хоёр орой нь $y = 12 − x^2$ дээр байна. Хамгийн их талбай хэд вэ?"], o: ["$16$", "$32$", "$24$", "$48$"], a: 1, e: ["$A = 2x(12 − x^2)$ and $A′ = 24 − 6x^2 = 0$ at $x = 2$. Then $A = 4 · 8 = 32$.", "$A = 2x(12 − x^2)$, $A′ = 24 − 6x^2 = 0$ эндээс $x = 2$. Тэгэхээр $A = 4 · 8 = 32$."] },
    { q: ["What is the smallest value of $f(x) = x + \\f{9}{x}$ for $x > 0$?", "$x > 0$ үед $f(x) = x + \\f{9}{x}$ функцийн хамгийн бага утга хэд вэ?"], o: ["$3$", "$9$", "$10$", "$6$"], a: 3, e: ["$1 − \\f{9}{x^2} = 0$ gives $x = 3$, and $f(3) = 6$. The $3$ is where the minimum happens, not its value.", "$1 − \\f{9}{x^2} = 0$ эндээс $x = 3$, $f(3) = 6$. $3$ бол минимум байрлах цэг, утга нь биш."] },
    { q: ["What is the absolute minimum of $f(x) = x^3 − 12x$ on $[0, 3]$?", "$f(x) = x^3 − 12x$ функцийн $[0, 3]$ дээрх хамгийн бага утга хэд вэ?"], o: ["$−16$", "$−9$", "$0$", "$2$"], a: 0, e: ["Candidates: $f(0) = 0$, $f(2) = −16$, $f(3) = −9$. ($x = −2$ is outside the interval.)", "Шалгах цэгүүд: $f(0) = 0$, $f(2) = −16$, $f(3) = −9$. ($x = −2$ завсарт орохгүй.)"] }
  ],
  related: ["related-rates", "disk-washer-method", "chain-rule"]
},
{
  id: "u-substitution", parent: "integrals", lesson: 4, unit: 6,
  name: ["u-substitution", "u-орлуулга"],
  line: ["A different shape with exactly the same area.", "Дүрс нь өөр ч талбай нь яг адилхан."],
  hook: ["How to choose u and change the limits", "u-г сонгох, хязгаарыг солих"],
  title: ["U-Substitution: How to Choose u, Worked Examples, Practice", "u-орлуулга: u-г хэрхэн сонгох, жишээ, дасгал | AP Calculus"],
  desc: ["How to choose u, change the limits, and check your answer with u-substitution. Five worked examples for AP Calculus, common mistakes, and practice with answers.",
    "u-г хэрхэн сонгох, интегралын хязгаарыг солих, хариугаа шалгах арга. Алхам алхмаар бодсон таван жишээ, түгээмэл алдаа, хариутай дасгал. AP Calculus, монгол хэлээр."],
  lede: ["u-substitution is the chain rule in reverse. Look for an inside function whose derivative is also in the integral, call the inside $u$, and the integral turns into one you already know.",
    "u-орлуулга бол гинжин дүрмийн урвуу үйлдэл. Уламжлал нь бас интеграл дотор байгаа дотоод функцийг олоод $u$ гэж тэмдэглэвэл интеграл чинь мэддэг хэлбэрт шилжинэ."],
  rule: ["$\\i f(g(x)) g′(x) dx = \\i f(u) du,  u = g(x)$", ["For a definite integral, change the limits too: $\\I{a}{b} f(g(x)) g′(x) dx = \\I{g(a)}{g(b)} f(u) du$", "Тодорхой интегралд хязгаарыг бас солино: $\\I{a}{b} f(g(x)) g′(x) dx = \\I{g(a)}{g(b)} f(u) du$"]],
  steps: [
    ["Choose $u$. Try the part inside parentheses, a root, an exponent or a denominator.", "$u$-г сонго. Хаалт, язгуур, зэрэг эсвэл хуваарь доторх хэсгийг туршиж үз."],
    ["Find $du = u′ dx$ and match it to what is left. You may be off by a constant, and that is fine.", "$du = u′ dx$-ийг олж, үлдсэн хэсэгтэй тулга. Тогтмол тоогоор зөрж болно."],
    ["Rewrite everything in $u$. If the integral has limits, change them now. No $x$ may remain.", "Бүгдийг $u$-ээр бич. Хязгаартай бол одоо соль. $x$ үлдэж болохгүй."],
    ["Integrate.", "Интегралыг бод."],
    ["No limits: put $x$ back and add $+ C$. With new limits: just plug in the $u$-values.", "Хязгааргүй бол $x$-ээ буцааж тавиад $+ C$ нэм. Шинэ хязгаартай бол $u$-ийн утгуудыг шууд орлуул."]
  ],
  table: { phone: "labels", h: ["How to choose u", "u-г хэрхэн сонгох вэ"], head: [["Integral", "Интеграл"], "$u$", "$du$", ["Answer", "Хариу"]],
    rows: [
      ["$\\i cos(3x) dx$", "$3x$", "$3 dx$", "$\\f{1}{3} sin(3x) + C$"],
      ["$\\i sin^3 x cos x dx$", "$sin x$", "$cos x dx$", "$\\f{1}{4} sin^4 x + C$"],
      ["$\\i \\f{1}{x ln x} dx$", "$ln x$", "$\\f{1}{x} dx$", "$ln|ln x| + C$"],
      ["$\\i \\f{e^{\\r{x}}}{\\r{x}} dx$", "$\\r{x}$", "$\\f{1}{2\\r{x}} dx$", "$2e^{\\r{x}} + C$"]
    ] },
  examples: [
    { t: ["Off by a constant", "Тогтмол тоогоор зөрөх үед"], q: ["Find $\\i x^2 (x^3 + 5)^4 dx$.", "$\\i x^2 (x^3 + 5)^4 dx$ интегралыг ол."], s: [
      ["$u = x^3 + 5,  du = 3x^2 dx$", ["The integral has $x^2 dx$, which is $\\f{1}{3} du$.", "Интегралд $x^2 dx$ байгаа нь $\\f{1}{3} du$."]],
      ["$\\f{1}{3} \\i u^4 du = \\f{1}{15} u^5 + C$", ["Power rule.", "Зэргийн дүрэм."]],
      ["$= \\f{1}{15} (x^3 + 5)^5 + C$", ["Check it: the derivative is $\\f{5}{15}(x^3 + 5)^4 · 3x^2 = x^2(x^3 + 5)^4$.", "Шалгая: уламжлал нь $\\f{5}{15}(x^3 + 5)^4 · 3x^2 = x^2(x^3 + 5)^4$."]] ] },
    { t: ["Changing the limits", "Хязгаар солих"], q: ["Evaluate $\\I{0}{2} x e^{x^2} dx$.", "$\\I{0}{2} x e^{x^2} dx$ интегралыг бод."], s: [
      ["$u = x^2,  du = 2x dx$", ["So $x dx = \\f{1}{2} du$.", "Тиймээс $x dx = \\f{1}{2} du$."]],
      ["$x = 0 → u = 0,  x = 2 → u = 4$", ["Put the old limits into $u = x^2$.", "Хуучин хязгааруудыг $u = x^2$-д орлуул."]],
      ["$\\f{1}{2} \\I{0}{4} e^u du = \\f{1}{2}(e^4 − e^0)$", ["Don’t go back to $x$. The limits are already $u$-values.", "$x$ рүү буцах хэрэггүй. Хязгаарууд аль хэдийн $u$-ийн утга."]],
      ["$= \\f{e^4 − 1}{2}$", ["An exact answer is best unless you are asked for a decimal.", "Аравтын бутархай гэж асуугаагүй бол яг утгаар нь үлдээ."]] ] },
    { t: ["A logarithm", "Логарифмтай"], q: ["Find $\\i \\f{(ln x)^2}{x} dx$.", "$\\i \\f{(ln x)^2}{x} dx$ интегралыг ол."], s: [
      ["$u = ln x,  du = \\f{1}{x} dx$", ["When you see $ln x$ together with $\\f{1}{x}$, try $u = ln x$.", "$ln x$, $\\f{1}{x}$ хоёр хамт байвал $u = ln x$-ийг туршиж үз."]],
      ["$\\i u^2 du = \\f{u^3}{3} + C$", ["The $\\f{1}{x} dx$ became $du$ exactly.", "$\\f{1}{x} dx$ яг $du$ болов."]],
      ["$= \\f{(ln x)^3}{3} + C$", ["Put $x$ back.", "$x$-ээ буцааж тавь."]] ] },
    { t: ["The integral of tan x", "tan x-ийн интеграл"], q: ["Find $\\i tan x dx$.", "$\\i tan x dx$ интегралыг ол."], s: [
      ["$\\i \\f{sin x}{cos x} dx$", ["Rewriting shows a denominator whose derivative is on top, up to a sign.", "Ингэж бичвэл хуваарийн уламжлал нь тэмдгээр л зөрөөд хүртвэрт байгаа нь харагдана."]],
      ["$u = cos x,  du = −sin x dx$", ["So $sin x dx = −du$.", "Тиймээс $sin x dx = −du$."]],
      ["$−\\i \\f{1}{u} du = −ln|cos x| + C$", ["This is the same as $ln|sec x| + C$.", "Энэ нь $ln|sec x| + C$-тэй адил."]] ] },
    { t: ["When an x is left over", "x илүү үлдэх үед"], q: ["Find $\\i x \\r{x + 1} dx$.", "$\\i x \\r{x + 1} dx$ интегралыг ол."], s: [
      ["$u = x + 1,  du = dx,  x = u − 1$", ["The extra $x$ doesn’t match $du$. Solve $u = x + 1$ for $x$ and use that.", "Илүү $x$ нь $du$-тэй таарахгүй. $u = x + 1$-ээс $x$-ийг олж орлуул."]],
      ["$\\i (u − 1) u^{1/2} du = \\i (u^{3/2} − u^{1/2}) du$", ["Now you can multiply out.", "Одоо хаалтаа нээж болно."]],
      ["$= \\f{2}{5}(x + 1)^{5/2} − \\f{2}{3}(x + 1)^{3/2} + C$", ["Integrate term by term and put $x$ back.", "Гишүүн бүрийг интегралчлаад $x$-ээ буцааж тавь."]] ] }
  ],
  mistakes: [
    ["$\\I{0}{2} x e^{x^2} dx = \\f{1}{2} \\I{0}{2} e^u du$", "$\\f{1}{2} \\I{0}{4} e^u du$", ["The limits $0$ and $2$ are $x$-values. With $du$, they must be $u$-values.", "$0$, $2$ нь $x$-ийн утга. $du$-тэй бол $u$-ийн утга байх ёстой."]],
    ["$\\i cos(3x) dx = sin(3x) + C$", "$\\f{1}{3} sin(3x) + C$", ["Differentiate your answer to check. You would get $3 cos(3x)$.", "Хариунаасаа уламжлал авч шалга. $3 cos(3x)$ гарах байсан."]],
    ["$\\i e^{x^2} dx = \\f{1}{2x} \\i e^u du$", ["No substitution works here", "Энд ямар ч орлуулга болохгүй"], ["Only constants can move outside the integral. $x$ can’t.", "Интегралын гадна зөвхөн тогтмол тоо гарна, $x$ гарч болохгүй."]]
  ],
  exam: [
    ["A common multiple-choice question asks which integral in $u$ equals the given one. Check three things: the constant, the new limits, and the function.", "Сонгох асуултад өгсөн интегралтай тэнцүү $u$-тэй интегралыг олуулах нь элбэг. Гурван зүйлийг шалга: тогтмол, шинэ хязгаар, функц."],
    ["On free response, don’t mix $x$-limits with $du$. That line is false even if your final answer is right.", "Нээлттэй хариултад $x$-ийн хязгаарыг $du$-тэй хольж бичиж болохгүй. Эцсийн хариу зөв байсан ч тэр мөр худал болно."],
    ["You often need it inside bigger problems, such as separable differential equations and volumes.", "Хувьсагч нь ялгагдах дифференциал тэгшитгэл, эзлэхүүн зэрэг том бодлогын дотор байнга хэрэг болно."]
  ],
  practice: [
    { q: "$\\i (2x + 1)^3 dx =$", o: ["$\\f{(2x + 1)^4}{4} + C$", "$\\f{(2x + 1)^4}{2} + C$", "$6(2x + 1)^2 + C$", "$\\f{(2x + 1)^4}{8} + C$"], a: 3, e: ["$u = 2x + 1$ and $dx = \\f{1}{2} du$, so you get $\\f{1}{2} · \\f{u^4}{4}$.", "$u = 2x + 1$, $dx = \\f{1}{2} du$ тул $\\f{1}{2} · \\f{u^4}{4}$ гарна."] },
    { q: "$\\I{0}{1} x(x^2 + 1)^3 dx =$", o: ["$\\f{15}{8}$", "$\\f{15}{4}$", "$\\f{15}{2}$", "$2$"], a: 0, e: ["$u = x^2 + 1$ goes from $1$ to $2$: $\\f{1}{2} \\I{1}{2} u^3 du = \\f{1}{8}(16 − 1) = \\f{15}{8}$.", "$u = x^2 + 1$ нь $1$-ээс $2$ хүртэл: $\\f{1}{2} \\I{1}{2} u^3 du = \\f{1}{8}(16 − 1) = \\f{15}{8}$."] },
    { q: ["With $u = \\r{x}$, the integral $\\I{1}{4} \\f{e^{\\r{x}}}{\\r{x}} dx$ equals", "$u = \\r{x}$ гэвэл $\\I{1}{4} \\f{e^{\\r{x}}}{\\r{x}} dx$ интеграл аль нь болох вэ?"], o: ["$2\\I{1}{4} e^u du$", "$\\f{1}{2}\\I{1}{2} e^u du$", "$2\\I{1}{2} e^u du$", "$\\I{1}{2} e^u du$"], a: 2, e: ["$du = \\f{1}{2\\r{x}} dx$, so $\\f{1}{\\r{x}} dx = 2 du$. The limits become $\\r{1} = 1$ and $\\r{4} = 2$.", "$du = \\f{1}{2\\r{x}} dx$ тул $\\f{1}{\\r{x}} dx = 2 du$. Хязгаар нь $\\r{1} = 1$, $\\r{4} = 2$ болно."] },
    { q: "$\\i \\f{e^x}{1 + e^x} dx =$", o: ["$e^x + C$", "$ln(1 + e^x) + C$", "$\\f{1}{1 + e^x} + C$", "$x + e^x + C$"], a: 1, e: ["$u = 1 + e^x$ and $du = e^x dx$, so the integral is $\\i \\f{1}{u} du$. $1 + e^x$ is always positive, so no absolute value is needed.", "$u = 1 + e^x$, $du = e^x dx$ тул интеграл $\\i \\f{1}{u} du$ болно. $1 + e^x$ үргэлж эерэг тул модуль хэрэггүй."] }
  ],
  related: ["chain-rule", "fundamental-theorem-of-calculus", "integration-by-parts"]
},
{
  id: "disk-washer-method", parent: "applications", lesson: 11, unit: 8,
  name: ["Disk and washer method", "Диск ба цагирагийн арга"],
  line: ["Spin a flat region and every slice is a ring.", "Хавтгай дүрсийг эргүүлбэл зүсмэл бүр нь цагираг болно."],
  pics: true,
  hook: ["Volumes of regions spun around a line", "Эргүүлж үүсгэсэн биеийн эзлэхүүн"],
  title: ["Disk and Washer Method: Volumes of Revolution, Step by Step", "Эргэлтийн биеийн эзлэхүүн: диск, цагирагийн арга | AP Calculus"],
  desc: ["Find volumes of revolution with the disk and washer methods: around the x-axis, the y-axis or a line like y = −1. Worked AP Calculus examples and practice with answers.",
    "Эргэлтийн биеийн эзлэхүүнийг диск, цагирагийн аргаар олох: x тэнхлэг, y тэнхлэг, y = −1 шулууныг тойруулах. Бодсон жишээ, хариутай дасгал. AP Calculus."],
  lede: ["Spin a flat region around a line and you get a solid. Slice it into thin circles and add up their areas. If the slice is a full circle, it’s a disk. If it has a hole, it’s a washer.",
    "Хавтгай дүрсийг шулуун тойруулан эргүүлбэл бие үүснэ. Түүнийг нимгэн дугуй зүсмэлүүдэд хувааж, талбайг нь нэмнэ. Зүсмэл нь бүтэн дугуй бол диск, голдоо нүхтэй бол цагираг."],
  rule: ["$V = π \\I{a}{b} (R^2 − r^2) dx$", ["$R$ is the distance from the axis to the far edge of the region, and $r$ is the distance to the near edge. With no hole, $r = 0$ and you have the disk method.", "$R$ нь тэнхлэгээс дүрсийн холын зах хүртэлх зай, $r$ нь ойрын зах хүртэлх зай. Нүхгүй бол $r = 0$, өөрөөр хэлбэл дискний арга."]],
  steps: [
    ["Sketch the region and the axis. Find where the curves meet, because those are your limits.", "Дүрс, тэнхлэгээ зур. Муруйнуудын огтлолцлыг ол, эдгээр нь хязгаар болно."],
    ["Slice perpendicular to the axis. A horizontal axis means $dx$. A vertical axis means $dy$.", "Тэнхлэгт перпендикуляр зүс. Хэвтээ тэнхлэг бол $dx$, босоо тэнхлэг бол $dy$."],
    ["Write $R$ and $r$ as distances from the axis to the curves.", "$R$, $r$-ийг тэнхлэгээс муруй хүртэлх зай болгож бич."],
    ["Square each one, subtract, integrate, and multiply by $π$.", "Тус бүрийг квадрат зэрэгт дэвшүүлж, хасаад, интегралчилж, $π$-ээр үржүүл."]
  ],
  table: { h: ["Finding the radius", "Радиусыг олох"], head: [["Spin around", "Тойрох тэнхлэг"], ["Integrate with", "Интегралчлах хувьсагч"], ["Radius to a curve", "Муруй хүртэлх радиус"]],
    rows: [
      [["the $x$-axis", "$x$ тэнхлэг"], "$dx$", "$f(x)$"],
      [["$y = k$, below the region", "$y = k$, дүрсээс доор"], "$dx$", "$f(x) − k$"],
      [["$y = k$, above the region", "$y = k$, дүрсээс дээр"], "$dx$", "$k − f(x)$"],
      [["the $y$-axis", "$y$ тэнхлэг"], "$dy$", ["$g(y)$, with the curve written as $x = g(y)$", "$g(y)$, муруйг $x = g(y)$ гэж бичнэ"]]
    ] },
  examples: [
    { t: ["Disk method", "Дискний арга"], q: ["The region under $y = \\r{x}$ from $x = 0$ to $4$ is spun around the $x$-axis. Find the volume.", "$y = \\r{x}$ муруйн доорх $x = 0$-ээс $4$ хүртэлх дүрсийг $x$ тэнхлэг тойруулан эргүүлэв. Эзлэхүүнийг ол."], s: [
      ["$R = \\r{x},  r = 0$", ["The region touches the axis, so there is no hole.", "Дүрс тэнхлэгт хүрч байгаа тул нүх байхгүй."]],
      ["$V = π \\I{0}{4} (\\r{x})^2 dx = π \\I{0}{4} x dx$", ["Squaring removes the root.", "Квадрат зэрэгт дэвшүүлэхэд язгуур арилна."]],
      ["$V = π · \\f{16}{2} = 8π$", ["Leave $π$ in the answer.", "$π$-ийг хариундаа үлдээ."]] ] },
    { t: ["Washer method", "Цагирагийн арга"], q: ["The region between $y = x$ and $y = x^2$ is spun around the $x$-axis. Find the volume.", "$y = x$ ба $y = x^2$-ийн хоорондох дүрсийг $x$ тэнхлэг тойруулан эргүүлэв. Эзлэхүүнийг ол."], s: [
      ["$x = x^2  →  x = 0, 1$", ["The limits are where the curves meet.", "Муруйнуудын огтлолцол нь хязгаар болно."]],
      ["$R = x,  r = x^2$", ["On $[0, 1]$, the line is farther from the axis.", "$[0, 1]$ дээр шулуун нь тэнхлэгээс хол байна."]],
      ["$V = π \\I{0}{1} (x^2 − x^4) dx = π(\\f{1}{3} − \\f{1}{5}) = \\f{2π}{15}$", ["Square first, then subtract.", "Эхлээд квадрат зэрэгт дэвшүүл, дараа нь хас."]] ] },
    { t: ["Around the line y = −1", "y = −1 шулууныг тойруулах"], q: ["Spin the same region around $y = −1$.", "Яг тэр дүрсийг $y = −1$ шулууныг тойруулан эргүүл."], s: [
      ["$R = x − (−1) = x + 1,  r = x^2 + 1$", ["The axis moved down by 1, so both radii grow by 1.", "Тэнхлэг 1-ээр доошилсон тул хоёр радиус хоёул 1-ээр нэмэгдэнэ."]],
      ["$V = π \\I{0}{1} [(x + 1)^2 − (x^2 + 1)^2] dx$", ["On many free-response parts, this setup is the whole answer.", "Нээлттэй асуултын олон хэсэгт зөвхөн энэ интегралыг бичихэд хангалттай."]],
      ["$= π \\I{0}{1} (2x − x^2 − x^4) dx = π(1 − \\f{1}{3} − \\f{1}{5}) = \\f{7π}{15}$", ["It is larger than example 2, because the region is farther from the axis.", "Дүрс тэнхлэгээс хол байгаа тул 2-р жишээнийхээс их гарлаа."]] ] },
    { t: ["Around the y-axis", "y тэнхлэгийг тойруулах"], q: ["Spin the same region around the $y$-axis.", "Яг тэр дүрсийг $y$ тэнхлэг тойруулан эргүүл."], s: [
      ["$x = y,  x = \\r{y}$", ["The axis is vertical, so integrate with $dy$ and solve each curve for $x$.", "Тэнхлэг босоо тул $dy$-ээр интегралчилна. Муруй бүрээс $x$-ийг ол."]],
      ["$R = \\r{y},  r = y$", ["For $y$ between $0$ and $1$, $\\r{y}$ is larger. The outer curve has switched.", "$y$ нь $0$, $1$-ийн хооронд байхад $\\r{y}$ нь их. Гадна талын муруй солигдсон байна."]],
      ["$V = π \\I{0}{1} (y − y^2) dy = π(\\f{1}{2} − \\f{1}{3}) = \\f{π}{6}$", ["The limits are $y$-values. Here they happen to be $0$ and $1$ again.", "Хязгаарууд нь $y$-ийн утга. Энд дахиад $0$, $1$ таарсан."]] ] },
    { t: ["No spinning: known cross sections", "Эргүүлэхгүй: мэдэгдэж буй хөндлөн огтлол"], q: ["The base of a solid is the region under $y = \\r{x}$ from $x = 0$ to $4$. Cross sections perpendicular to the $x$-axis are squares. Find the volume.", "Биеийн суурь нь $y = \\r{x}$ муруйн доорх $x = 0$-ээс $4$ хүртэлх дүрс. $x$ тэнхлэгт перпендикуляр огтлолууд нь квадрат. Эзлэхүүнийг ол."], s: [
      ["$\\t{side} = \\r{x},  A(x) = (\\r{x})^2 = x$", ["Nothing spins, so there are no circles and no $π$.", "Юу ч эргэхгүй тул дугуй ч, $π$ ч байхгүй."], "$\\t{тал} = \\r{x},  A(x) = (\\r{x})^2 = x$"],
      ["$V = \\I{0}{4} x dx = 8$", ["Compare with example 1: the same base gave $8π$.", "1-р жишээтэй харьцуул: ижил суурьтай, $8π$ гарсан."]] ] }
  ],
  mistakes: [
    ["$π \\i (R − r)^2 dx$", "$π \\i (R^2 − r^2) dx$", ["A washer is the big circle minus the small circle: $πR^2 − πr^2$.", "Цагираг бол том дугуйгаас бага дугуйг хассан талбай: $πR^2 − πr^2$."]],
    [["Using $R = x$ when the axis is $y = −1$", "Тэнхлэг $y = −1$ байхад $R = x$ гэж авах"], "$R = x + 1$", ["Measure from the axis you were given, not from the $x$-axis.", "$x$ тэнхлэгээс биш, өгсөн тэнхлэгээс хэмж."]],
    [["Writing $π$ for square cross sections", "Квадрат огтлолд $π$ бичих"], "$V = \\i A(x) dx$", ["$π$ comes from circles only.", "$π$ зөвхөн дугуйгаас гардаг."]]
  ],
  exam: [
    ["Area and volume is one of the most common free-response topics. Many parts say “write, but do not evaluate, an integral expression”, so stop once the integral is written.", "Талбай, эзлэхүүн бол нээлттэй асуултад хамгийн их гардаг сэдвийн нэг. “Интеграл илэрхийллийг бич, бүү бод” гэсэн бол интегралаа бичээд л зогс."],
    ["The shell method isn’t part of the AP course. You can use it if you know it, but every AP problem can be done with disks, washers or cross sections.", "Цилиндр давхаргын (shell) арга AP хөтөлбөрт ороогүй. Мэддэг бол хэрэглэж болно, гэхдээ AP-ийн бүх бодлогыг диск, цагираг, хөндлөн огтлолоор бодож болно."],
    ["On the calculator section, store the intersection points in the calculator. Rounding them early can make your third decimal place wrong.", "Тооны машинтай хэсэгт огтлолцлын цэгүүдээ машиндаа хадгал. Эрт тоймловол гурав дахь орон буруу гарч болно."]
  ],
  practice: [
    { q: ["The region under $y = e^x$ from $x = 0$ to $1$ is spun around the $x$-axis. The volume is", "$y = e^x$ муруйн доорх $x = 0$-ээс $1$ хүртэлх дүрсийг $x$ тэнхлэг тойруулав. Эзлэхүүн нь"], o: ["$π(e − 1)$", "$\\f{π}{2}(e^2 − 1)$", "$π(e^2 − 1)$", "$\\f{1}{2}(e^2 − 1)$"], a: 1, e: ["$π \\I{0}{1} (e^x)^2 dx = π \\I{0}{1} e^{2x} dx = \\f{π}{2}(e^2 − 1)$.", "$π \\I{0}{1} (e^x)^2 dx = π \\I{0}{1} e^{2x} dx = \\f{π}{2}(e^2 − 1)$."] },
    { q: ["The region between $y = x^2$ and $y = 4$ is spun around the $x$-axis. Which integral gives the volume?", "$y = x^2$ ба $y = 4$-ийн хоорондох дүрсийг $x$ тэнхлэг тойруулав. Эзлэхүүнийг аль интеграл өгөх вэ?"], o: ["$π\\I{−2}{2} (4 − x^2)^2 dx$", "$π\\I{0}{2} (16 − x^4) dx$", "$π\\I{−2}{2} (x^4 − 16) dx$", "$π\\I{−2}{2} (16 − x^4) dx$"], a: 3, e: ["$R = 4$ and $r = x^2$, from $x = −2$ to $2$. The first choice is what you get around $y = 4$.", "$R = 4$, $r = x^2$, $x = −2$-оос $2$ хүртэл. Эхний сонголт нь $y = 4$-ийг тойруулсан үеийнх."] },
    { q: ["The same region, between $y = x^2$ and $y = 4$, is spun around $y = 4$. The volume is", "Мөн $y = x^2$ ба $y = 4$-ийн хоорондох дүрсийг $y = 4$ шулууныг тойруулав. Эзлэхүүн нь"], o: ["$π\\I{−2}{2} (4 − x^2)^2 dx$", "$π\\I{−2}{2} (16 − x^4) dx$", "$π\\I{−2}{2} (4 − x^2) dx$", "$π\\I{0}{4} (4 − y)^2 dy$"], a: 0, e: ["The region touches the axis, so it’s a disk. The radius is $4 − x^2$.", "Дүрс тэнхлэгт хүрч байгаа тул диск. Радиус нь $4 − x^2$."] },
    { q: ["The first-quadrant region between the $y$-axis, $y = x^2$ and $y = 4$ is spun around the $y$-axis. The volume is", "Нэгдүгээр мөчид $y$ тэнхлэг, $y = x^2$, $y = 4$-өөр хүрээлэгдсэн дүрсийг $y$ тэнхлэг тойруулав. Эзлэхүүн нь"], o: ["$4π$", "$16π$", "$8π$", "$\\f{64π}{5}$"], a: 2, e: ["$x = \\r{y}$, so $V = π \\I{0}{4} y dy = 8π$.", "$x = \\r{y}$ тул $V = π \\I{0}{4} y dy = 8π$."] }
  ],
  related: ["u-substitution", "riemann-sums", "optimization"]
},
{
  id: "convergence-tests", parent: "series", lesson: 2, unit: 10, bc: true,
  name: ["Convergence tests", "Нийлэлтийн шалгуурууд"],
  line: ["First, check that the terms shrink to 0.", "Эхлээд гишүүд нь 0 рүү тэмүүлж байгааг шалга."],
  hook: ["Which test to use for which series", "Аль цуваанд аль шалгуурыг хэрэглэх"],
  title: ["Series Convergence Tests: Which One to Use (AP Calculus BC)", "Цувааны нийлэлтийн шалгуур: алийг нь сонгох вэ | AP Calculus BC"],
  desc: ["Which convergence test should you use? A quick chart for AP Calculus BC, worked examples for the main tests, common mistakes, and practice with answers.",
    "Цувааны нийлэлтийг шалгахдаа аль шалгуурыг хэрэглэх вэ? AP Calculus BC-ийн товч хүснэгт, алхам алхмаар бодсон жишээ, түгээмэл алдаа, хариутай дасгал."],
  lede: ["Most of the work is choosing the test. First check whether the terms go to $0$. If they do, the form of the terms tells you which test to try.",
    "Гол ажил нь шалгуураа зөв сонгох. Эхлээд гишүүд нь $0$ рүү тэмүүлж байгаа эсэхийг шалга. Тийм бол гишүүний хэлбэр нь аль шалгуурыг хэрэглэхийг хэлж өгнө."],
  rule: ["$\\t{If } \\L{n→∞} a_n ≠ 0 \\t{, then } \\S{n=1}{∞} a_n \\t{ diverges}$", ["Always check this first. It can prove divergence but never convergence.", "Үүнийг үргэлж түрүүлж шалга. Энэ шалгуур задрахыг баталж чадна, нийлэхийг хэзээ ч баталж чадахгүй."]],
  ruleMn: "$\\L{n→∞} a_n ≠ 0 \\t{ бол } \\S{n=1}{∞} a_n \\t{ задарна}$",
  steps: [
    ["Do the terms go to $0$? If not, the series diverges and you are done.", "Гишүүд $0$ рүү тэмүүлж байна уу? Үгүй бол цуваа задарна, болоо."],
    ["Is it geometric ($ar^n$) or a p-series ($\\f{1}{n^p}$)? Then you know the answer right away.", "Геометр ($ar^n$) эсвэл p-цуваа ($\\f{1}{n^p}$) мөн үү? Тийм бол хариу шууд мэдэгдэнэ."],
    ["Is there a factorial or an $n$th power? Try the ratio test.", "Факториал эсвэл $n$ зэрэг байна уу? Харьцааны шалгуурыг турш."],
    ["Is it a fraction made of powers of $n$? Compare it with a p-series.", "$n$-ийн зэргүүдээс тогтсон бутархай юу? p-цуваатай харьцуул."],
    ["Does the sign alternate? Use the alternating series test, then check the absolute values too.", "Тэмдэг нь ээлжилж байна уу? Ээлжлэн тэмдэгт цувааны шалгуур хэрэглээд, абсолют утгатай цувааг бас шалга."]
  ],
  table: { phone: "stack", h: ["Which test should I use?", "Аль шалгуурыг хэрэглэх вэ?"], head: [["The terms look like", "Гишүүний хэлбэр"], ["Test", "Шалгуур"], ["Result", "Дүгнэлт"]],
    rows: [
      ["$a_n → L ≠ 0$", ["nth-term test", "n-р гишүүний шалгуур"], ["Diverges", "Задарна"]],
      ["$ar^n$", ["Geometric series", "Геометр цуваа"], ["Converges if $|r| < 1$, otherwise diverges", "$|r| < 1$ бол нийлнэ, бусад үед задарна"]],
      ["$\\f{1}{n^p}$", ["p-series", "p-цуваа"], ["Converges if $p > 1$, otherwise diverges", "$p > 1$ бол нийлнэ, бусад үед задарна"]],
      ["$\\f{3n + 1}{n^3 + 2}$", ["Limit comparison", "Хязгаарын харьцуулалт"], ["Same as the series you compare with, if the limit is positive and finite", "Хязгаар нь эерэг, төгсгөлөг бол харьцуулсан цуваатайгаа адил"]],
      ["$n!,  2^n,  \\f{x^n}{n}$", ["Ratio test", "Харьцааны шалгуур"], ["Converges if $L < 1$, diverges if $L > 1$, no answer if $L = 1$", "$L < 1$ бол нийлнэ, $L > 1$ бол задарна, $L = 1$ бол дүгнэлт гарахгүй"]],
      ["$(−1)^n b_n$", ["Alternating series test", "Ээлжлэн тэмдэгт цувааны шалгуур"], ["Converges if $b_n$ decreases to $0$", "$b_n$ буурч $0$ рүү тэмүүлбэл нийлнэ"]],
      ["$\\f{1}{n ln n}$", ["Integral test", "Интегралын шалгуур"], ["Same as $\\I{}{∞} f(x) dx$, if $f$ is positive, continuous and decreasing", "$f$ эерэг, тасралтгүй, буурдаг бол $\\I{}{∞} f(x) dx$-тэй адил"]]
    ] },
  examples: [
    { t: ["nth-term test", "n-р гишүүний шалгуур"], q: ["Does $\\S{n=1}{∞} \\f{n}{2n + 1}$ converge?", "$\\S{n=1}{∞} \\f{n}{2n + 1}$ цуваа нийлэх үү?"], s: [
      ["$\\L{n→∞} \\f{n}{2n + 1} = \\f{1}{2}$", ["The terms go to $\\f{1}{2}$, not to $0$.", "Гишүүд $0$ рүү биш, $\\f{1}{2}$ рүү тэмүүлнэ."]],
      ["$\\f{1}{2} ≠ 0  \\t{ → diverges}$", ["You keep adding about a half forever. No other test is needed.", "Бараг хагасыг төгсгөлгүй нэмсээр байна. Өөр шалгуур хэрэггүй."], "$\\f{1}{2} ≠ 0  \\t{ → задарна}$"] ] },
    { t: ["Limit comparison", "Хязгаарын харьцуулалт"], q: ["Does $\\S{n=1}{∞} \\f{3n + 1}{n^3 + 2}$ converge?", "$\\S{n=1}{∞} \\f{3n + 1}{n^3 + 2}$ цуваа нийлэх үү?"], s: [
      ["$\\f{3n}{n^3} = \\f{3}{n^2}  →  b_n = \\f{1}{n^2}$", ["Keep only the strongest power on the top and the bottom to find what to compare with.", "Хүртвэр, хуваарийн хамгийн өндөр зэргийг л үлдээвэл юутай харьцуулахаа мэднэ."]],
      ["$\\L{n→∞} \\f{3n + 1}{n^3 + 2} · \\f{n^2}{1} = 3$", ["The limit is positive and finite, so both series do the same thing.", "Хязгаар эерэг, төгсгөлөг тул хоёр цуваа адилхан."]],
      ["$\\S{n=1}{∞} \\f{1}{n^2} \\t{ converges → converges}$", ["It’s a p-series with $p = 2 > 1$. Say this, because it is part of the reason.", "$p = 2 > 1$ бүхий p-цуваа. Энэ нь үндэслэлийн нэг хэсэг тул заавал бич."], "$\\S{n=1}{∞} \\f{1}{n^2} \\t{ нийлнэ → нийлнэ}$"] ] },
    { t: ["Ratio test", "Харьцааны шалгуур"], q: ["Does $\\S{n=1}{∞} \\f{n^2}{2^n}$ converge?", "$\\S{n=1}{∞} \\f{n^2}{2^n}$ цуваа нийлэх үү?"], s: [
      ["$|\\f{a_{n+1}}{a_n}| = \\f{(n + 1)^2}{2^{n+1}} · \\f{2^n}{n^2}$", ["Divide the next term by this one. Turn the division into multiplication.", "Дараагийн гишүүнийг энэ гишүүнд хуваа. Хуваахыг үржих болго."]],
      ["$= \\f{1}{2} (\\f{n + 1}{n})^2  →  \\f{1}{2}$", ["$\\f{n + 1}{n}$ goes to $1$.", "$\\f{n + 1}{n}$ нь $1$ рүү тэмүүлнэ."]],
      ["$L = \\f{1}{2} < 1  \\t{ → converges}$", ["The $2^n$ grows much faster than $n^2$.", "$2^n$ нь $n^2$-аас хамаагүй хурдан өснө."], "$L = \\f{1}{2} < 1  \\t{ → нийлнэ}$"] ] },
    { t: ["Absolute or conditional?", "Абсолют уу, нөхцөлт үү?"], q: ["Does $\\S{n=1}{∞} \\f{(−1)^n}{\\r{n}}$ converge absolutely, converge conditionally, or diverge?", "$\\S{n=1}{∞} \\f{(−1)^n}{\\r{n}}$ цуваа абсолют нийлэх үү, нөхцөлт нийлэх үү, эсвэл задрах уу?"], s: [
      ["$\\S{n=1}{∞} \\f{1}{\\r{n}} \\t{ diverges}$", ["Absolute values first: a p-series with $p = \\f{1}{2}$. So it does not converge absolutely.", "Эхлээд абсолют утга: $p = \\f{1}{2}$ бүхий p-цуваа. Тиймээс абсолют нийлэхгүй."], "$\\S{n=1}{∞} \\f{1}{\\r{n}} \\t{ задарна}$"],
      ["$b_n = \\f{1}{\\r{n}} \\t{ decreases to } 0$", ["Both conditions of the alternating series test hold, so the original series converges.", "Ээлжлэн тэмдэгт цувааны шалгуурын хоёр нөхцөл биелсэн тул анхны цуваа нийлнэ."], "$b_n = \\f{1}{\\r{n}} \\t{ буурч } 0 \\t{ рүү тэмүүлнэ}$"],
      ["$\\t{converges conditionally}$", ["It converges only because the signs alternate.", "Зөвхөн тэмдэг нь ээлжилдгийн ачаар нийлж байна."], "$\\t{нөхцөлт нийлнэ}$"] ] },
    { t: ["Integral test", "Интегралын шалгуур"], q: ["Does $\\S{n=2}{∞} \\f{1}{n ln n}$ converge?", "$\\S{n=2}{∞} \\f{1}{n ln n}$ цуваа нийлэх үү?"], s: [
      ["$f(x) = \\f{1}{x ln x}$", ["For $x ≥ 2$ it is positive, continuous and decreasing. State this before you integrate.", "$x ≥ 2$ үед эерэг, тасралтгүй, буурдаг. Интегралчлахаасаа өмнө үүнийг бич."]],
      ["$\\I{2}{∞} \\f{1}{x ln x} dx = \\L{b→∞} [ln(ln b) − ln(ln 2)] = ∞$", ["Use $u = ln x$.", "$u = ln x$ орлуулга хэрэглэ."]],
      ["$\\t{diverges}$", ["The terms go to $0$ faster than $\\f{1}{n}$, and it still diverges.", "Гишүүд нь $\\f{1}{n}$-ээс хурдан $0$ рүү тэмүүлдэг ч задарна."], "$\\t{задарна}$"] ] }
  ],
  mistakes: [
    [["“The terms go to $0$, so it converges”", "“Гишүүд $0$ рүү тэмүүлж байгаа тул нийлнэ”"], ["Then you need another test", "Өөр шалгуур хэрэгтэй"], ["$\\S{n=1}{∞} \\f{1}{n}$ has terms going to $0$ and diverges.", "$\\S{n=1}{∞} \\f{1}{n}$-ийн гишүүд $0$ рүү тэмүүлдэг ч задарна."]],
    [["“The ratio test gives $1$, so it diverges”", "“Харьцааны шалгуур $1$ өгсөн тул задарна”"], ["$L = 1$ tells you nothing", "$L = 1$ бол юу ч хэлэхгүй"], ["$\\f{1}{n}$ and $\\f{1}{n^2}$ both give $1$. One diverges and the other converges.", "$\\f{1}{n}$, $\\f{1}{n^2}$ хоёулаа $1$ өгдөг. Нэг нь задарч, нөгөө нь нийлнэ."]],
    [["“$\\f{1}{n + 1} < \\f{1}{n}$, so $\\S{n=1}{∞} \\f{1}{n + 1}$ diverges”", "“$\\f{1}{n + 1} < \\f{1}{n}$ тул $\\S{n=1}{∞} \\f{1}{n + 1}$ задарна”"], ["Use limit comparison", "Хязгаарын харьцуулалт хэрэглэ"], ["It does diverge, but being smaller than a divergent series proves nothing.", "Үнэндээ задардаг. Гэхдээ задардаг цуваанаас бага байх нь юуг ч батлахгүй."]]
  ],
  exam: [
    ["Name the test and show that its conditions hold. “Converges by the ratio test, because $L = \\f{1}{2} < 1$” is the kind of sentence graders look for.", "Шалгуурынхаа нэрийг бичиж, нөхцөл нь биелснийг харуул. “$L = \\f{1}{2} < 1$ тул харьцааны шалгуураар нийлнэ” гэсэн өгүүлбэр хэрэгтэй."],
    ["Radius and interval of convergence questions start with the ratio test. At the endpoints it gives $1$, so test those with a different method.", "Нийлэлтийн радиус, завсрын асуулт харьцааны шалгуураас эхэлнэ. Төгсгөлүүд дээр $1$ гарах тул тэднийг өөр аргаар шалга."],
    ["The root test isn’t on the AP exam. Everything can be done with the tests in the chart.", "Язгуурын шалгуур AP шалгалтад ордоггүй. Бүгдийг дээрх хүснэгтийн шалгуураар бодож болно."]
  ],
  practice: [
    { q: ["Which series converges?", "Аль цуваа нийлэх вэ?"], o: ["$\\S{n=1}{∞} \\f{1}{\\r{n}}$", "$\\S{n=1}{∞} \\f{n}{n + 1}$", "$\\S{n=1}{∞} \\f{1}{n^{1.1}}$", "$\\S{n=1}{∞} \\f{1}{n}$"], a: 2, e: ["It’s a p-series with $p = 1.1 > 1$. The others have $p = \\f{1}{2}$, terms going to $1$, and $p = 1$.", "$p = 1.1 > 1$ бүхий p-цуваа. Бусад нь $p = \\f{1}{2}$, гишүүд нь $1$ рүү тэмүүлдэг, $p = 1$."] },
    { q: ["What does the ratio test say about $\\S{n=1}{∞} \\f{n · 3^n}{4^n}$?", "$\\S{n=1}{∞} \\f{n · 3^n}{4^n}$ цувааны талаар харьцааны шалгуур юу хэлэх вэ?"], o: [["$L = \\f{3}{4}$, converges", "$L = \\f{3}{4}$, нийлнэ"], ["$L = \\f{3}{4}$, diverges", "$L = \\f{3}{4}$, задарна"], ["$L = 1$, no answer", "$L = 1$, дүгнэлт гарахгүй"], ["$L = \\f{4}{3}$, diverges", "$L = \\f{4}{3}$, задарна"]], a: 0, e: ["The ratio is $\\f{n + 1}{n} · \\f{3}{4}$, which goes to $\\f{3}{4} < 1$.", "Харьцаа нь $\\f{n + 1}{n} · \\f{3}{4}$ бөгөөд $\\f{3}{4} < 1$ рүү тэмүүлнэ."] },
    { q: ["The series $\\S{n=1}{∞} \\f{(−1)^{n+1}}{n}$", "$\\S{n=1}{∞} \\f{(−1)^{n+1}}{n}$ цуваа"], o: [["diverges", "задарна"], ["converges conditionally", "нөхцөлт нийлнэ"], ["converges absolutely", "абсолют нийлнэ"], ["can’t be decided", "тодорхойлох боломжгүй"]], a: 1, e: ["It converges by the alternating series test, but $\\S{n=1}{∞} \\f{1}{n}$ diverges.", "Ээлжлэн тэмдэгт цувааны шалгуураар нийлнэ, харин $\\S{n=1}{∞} \\f{1}{n}$ задарна."] },
    { q: ["Which series should you compare $\\S{n=1}{∞} \\f{\\r{n}}{n^2 + 1}$ with?", "$\\S{n=1}{∞} \\f{\\r{n}}{n^2 + 1}$ цувааг алинтай нь харьцуулах вэ?"], o: ["$\\S{n=1}{∞} \\f{1}{n^2}$", "$\\S{n=1}{∞} \\f{1}{n}$", "$\\S{n=1}{∞} \\f{1}{\\r{n}}$", "$\\S{n=1}{∞} \\f{1}{n^{3/2}}$"], a: 3, e: ["The strongest powers give $\\f{n^{1/2}}{n^2} = \\f{1}{n^{3/2}}$. Here $p = \\f{3}{2} > 1$, so the series converges.", "Хамгийн өндөр зэргүүд нь $\\f{n^{1/2}}{n^2} = \\f{1}{n^{3/2}}$. $p = \\f{3}{2} > 1$ тул цуваа нийлнэ."] }
  ],
  related: ["taylor-series", "lhopitals-rule", "u-substitution"]
},
/* The five pages below are in English only. Give every text a second, Mongolian version before publishing them in Mongolian. */
{
  id: "riemann-sums", parent: "integrals", lesson: 1, unit: 6, enOnly: true,
  name: ["Riemann sums", "Риманы нийлбэр"],
  line: "Width times height, then add.",
  hook: "Left, right, midpoint and trapezoid",
  title: "Riemann Sums: Left, Right, Midpoint, Trapezoid (AP Calculus)",
  desc: "How to find left, right, midpoint and trapezoidal sums in AP Calculus, from a formula or a table with uneven widths, and how to tell an overestimate from an underestimate.",
  lede: "A Riemann sum estimates the area under a curve by cutting it into strips. Find the width of each strip, find its height, multiply, and add. As the strips get thinner, the sum turns into the integral.",
  rule: ["$\\I{a}{b} f(x) dx ≈ \\S{k=1}{n} f(x_k) · Δx$", "$Δx = \\f{b − a}{n}$ when every strip has the same width. The type of sum only changes where you read the height $f(x_k)$."],
  steps: [
    "Find the width of each strip. For $n$ equal strips it is $\\f{b − a}{n}$. In a table, subtract neighboring $x$-values, because the widths may be different.",
    "Choose where to read the heights: the left ends, the right ends, or the middles.",
    "Multiply each height by the width of its own strip.",
    "Add the products. Include units if the problem has them."
  ],
  table: { phone: "labels", h: "Too big or too small?", head: ["Sum", "Too small when", "Too big when"],
    rows: [
      ["Left sum", "$f$ is increasing", "$f$ is decreasing"],
      ["Right sum", "$f$ is decreasing", "$f$ is increasing"],
      ["Trapezoidal sum", "the graph is concave down", "the graph is concave up"],
      ["Midpoint sum", "the graph is concave up", "the graph is concave down"]
    ] },
  examples: [
    { t: "Left and right sums", q: "Estimate $\\I{0}{2} x^2 dx$ with a left sum and a right sum, using four equal strips.", s: [
      ["$Δx = \\f{2 − 0}{4} = 0.5$", "The strips start at $0$, $0.5$, $1$ and $1.5$, and the last one ends at $2$."],
      ["$L = 0.5(0 + 0.25 + 1 + 2.25) = 1.75$", "Heights at the left ends. The last point, $x = 2$, isn’t used."],
      ["$R = 0.5(0.25 + 1 + 2.25 + 4) = 3.75$", "Heights at the right ends. The first point, $x = 0$, isn’t used."],
      ["$1.75 < \\f{8}{3} < 3.75$", "$x^2$ is increasing here, so the left sum is too small and the right sum is too big. The exact area is $\\f{8}{3}$."] ] },
    { t: "Midpoint sum", q: "Estimate $\\I{0}{4} x^2 dx$ with a midpoint sum, using two equal strips.", s: [
      ["$Δx = \\f{4 − 0}{2} = 2$", "The strips are $[0, 2]$ and $[2, 4]$."],
      ["$x = 1  \\t{ and }  x = 3$", "Read the height in the middle of each strip."],
      ["$M = 2(1^2 + 3^2) = 20$", "The exact answer is $\\f{64}{3} ≈ 21.3$, so two strips already come close."] ] },
    { t: "Trapezoids from a table", q: "Water flows into a tank at a rate $R(t)$ liters per minute, with $R(0) = 4$, $R(2) = 7$, $R(5) = 9$ and $R(8) = 6$. Use a trapezoidal sum with three strips to estimate $\\I{0}{8} R(t) dt$.", s: [
      ["$\\t{widths: } 2, 3, 3$", "Subtract the times. They aren’t equal, so you can’t pull out one $Δt$."],
      ["$2 · \\f{4 + 7}{2} + 3 · \\f{7 + 9}{2} + 3 · \\f{9 + 6}{2}$", "Each trapezoid is its width times the average of its two heights."],
      ["$= 11 + 24 + 22.5 = 57.5 \\t{ liters}$", "Liters per minute times minutes gives liters."] ] },
    { t: "From a sum to an integral", q: "Write $\\L{n→∞} \\S{k=1}{n} \\r{1 + \\f{3k}{n}} · \\f{3}{n}$ as an integral and find its value.", s: [
      ["$Δx = \\f{3}{n}$", "This is the width, so the interval is $3$ units long."],
      ["$x_k = 1 + \\f{3k}{n}$", "The points start at $1$, so the interval is $[1, 4]$, and the function is $\\r{x}$."],
      ["$\\I{1}{4} \\r{x} dx = \\f{2}{3}(8 − 1) = \\f{14}{3}$", "Now it’s an ordinary integral."] ] },
    { t: "Over or under?", q: "$f$ is decreasing and concave up on $[0, 6]$. Compare its left, right and trapezoidal sums with $\\I{0}{6} f(x) dx$.", s: [
      ["$\\t{left sum: too big}$", "A decreasing function starts each strip at its highest point."],
      ["$\\t{right sum: too small}$", "It ends each strip at its lowest point."],
      ["$\\t{trapezoidal sum: too big}$", "On a concave up graph, the slanted tops lie above the curve."] ] }
  ],
  mistakes: [
    ["Using one width for the whole table", "Subtract $x$-values for every strip", "AP tables often have uneven spacing, and that is on purpose."],
    ["Using all $n + 1$ heights in a left sum", "$n$ strips use $n$ heights", "A left sum skips the last value. A right sum skips the first."],
    ["“$f$ is concave up, so the left sum is too small”", "Left and right sums depend on increasing or decreasing", "Concavity decides trapezoidal and midpoint sums."]
  ],
  exam: [
    "The table question is common on free response. Write out every product, such as $2 · \\f{4 + 7}{2} + …$, before you add. The setup is what earns the credit.",
    "When you are asked if an estimate is too big or too small, give the reason: “$f$ is increasing, so the left sum is an underestimate.”",
    "If the problem has units, say what the integral means: a rate in liters per minute, added up over minutes, is a number of liters."
  ],
  practice: [
    { q: "Estimate $\\I{0}{6} x^2 dx$ with a right sum and three equal strips.", o: ["$40$", "$112$", "$72$", "$56$"], a: 1, e: "$Δx = 2$ and the right ends are $2$, $4$, $6$: $2(4 + 16 + 36) = 112$." },
    { q: "$f$ is positive, increasing and concave up. Which estimate of $\\I{a}{b} f(x) dx$ is too small?", o: ["Right sum", "Trapezoidal sum", "Left sum", "None of these"], a: 2, e: "The left sum uses the lowest height of each strip. The other two are too big." },
    { q: "$\\L{n→∞} \\S{k=1}{n} (1 + \\f{2k}{n})^3 · \\f{2}{n} =$", o: ["$\\I{0}{2} x^3 dx$", "$\\I{1}{2} x^3 dx$", "$\\I{0}{1} (1 + 2x)^3 dx$", "$\\I{1}{3} x^3 dx$"], a: 3, e: "The width $\\f{2}{n}$ gives an interval of length $2$, and the points start at $1$. So it is $[1, 3]$ with $x^3$." },
    { q: "$f(0) = 2$, $f(1) = 6$ and $f(4) = 10$. The trapezoidal sum with two strips for $\\I{0}{4} f(x) dx$ is", o: ["$28$", "$20$", "$36$", "$24$"], a: 0, e: "$1 · \\f{2 + 6}{2} + 3 · \\f{6 + 10}{2} = 4 + 24 = 28$." }
  ],
  related: ["fundamental-theorem-of-calculus", "u-substitution", "disk-washer-method"]
},
{
  id: "fundamental-theorem-of-calculus", parent: "integrals", lesson: 2, unit: 6, enOnly: true,
  name: ["Fundamental Theorem of Calculus", "Калкулусын үндсэн теорем"],
  line: "Integrals and derivatives undo each other.",
  hook: "Both parts, with the chain rule version",
  title: "Fundamental Theorem of Calculus: Both Parts, With Examples",
  desc: "Both parts of the Fundamental Theorem of Calculus for AP Calculus: evaluating integrals, derivatives of integrals with a function on top, accumulation problems and practice.",
  lede: "The theorem has two parts. One lets you find $\\I{a}{b} f(x) dx$ by subtracting two values of an antiderivative. The other says that the derivative of an accumulated area is the function you were adding up.",
  rule: ["$\\I{a}{b} f(x) dx = F(b) − F(a)$", "Here $F′ = f$. The other part: $\\f{d}{dx} \\I{a}{x} f(t) dt = f(x)$. Both need $f$ to be continuous."],
  steps: [
    "Decide which part you need. A number at both ends means you evaluate. A derivative in front of an integral means you use the other part.",
    "To evaluate, find an antiderivative $F$, then work out $F(b) − F(a)$. Keep the second value in parentheses.",
    "For $\\f{d}{dx} \\I{a}{x} f(t) dt$, replace $t$ with $x$. You don’t integrate anything.",
    "If the top is a function such as $x^2$, put it in for $t$ and multiply by its derivative. That is the chain rule."
  ],
  table: { phone: "stack", h: "What you see and what to write", head: ["You see", "Write"],
    rows: [
      ["$\\I{a}{b} f(x) dx$", "$F(b) − F(a)$"],
      ["$\\f{d}{dx} \\I{a}{x} f(t) dt$", "$f(x)$"],
      ["$\\f{d}{dx} \\I{a}{u(x)} f(t) dt$", "$f(u(x)) · u′(x)$"],
      ["$\\f{d}{dx} \\I{x}{b} f(t) dt$", "$−f(x)$"],
      ["$f(a)$ and $f′$, and you want $f(b)$", "$f(b) = f(a) + \\I{a}{b} f′(x) dx$"]
    ] },
  examples: [
    { t: "Evaluate an integral", q: "Find $\\I{1}{3} (3x^2 − 2x) dx$.", s: [
      ["$F(x) = x^3 − x^2$", "Any antiderivative works. The $+ C$ would cancel, so leave it out."],
      ["$F(3) − F(1) = (27 − 9) − (1 − 1)$", "Top value first, then subtract the whole bottom value."],
      ["$= 18$", "Check $F$ by taking its derivative: $3x^2 − 2x$."] ] },
    { t: "Derivative of an integral", q: "$g(x) = \\I{2}{x} \\r{t^3 + 1} dt$. Find $g′(x)$.", s: [
      ["$g′(x) = \\r{x^3 + 1}$", "Replace $t$ with $x$. The $2$ at the bottom doesn’t matter, because it is a constant."],
      ["$g′(2) = \\r{9} = 3$", "And $g(2) = 0$, because the interval has no width."] ] },
    { t: "A function on top", q: "Find $\\f{d}{dx} \\I{0}{x^2} cos(t^2) dt$.", s: [
      ["$u = x^2,  u′ = 2x$", "The top isn’t just $x$, so this is a chain rule problem."],
      ["$cos((x^2)^2) · 2x$", "Put $x^2$ in for $t$, then multiply by $2x$."],
      ["$= 2x cos(x^4)$", "You could not have found this by integrating first: $cos(t^2)$ has no simple antiderivative."] ] },
    { t: "Start value plus change", q: "A tank holds $30$ liters at $t = 0$. Water flows in at $6\\r{t}$ liters per minute. How much is in the tank at $t = 4$?", s: [
      ["$V(4) = V(0) + \\I{0}{4} 6\\r{t} dt$", "Start value plus the change. Many students forget the start value."],
      ["$\\I{0}{4} 6t^{1/2} dt = 4 · 4^{3/2} − 0 = 32$", "The antiderivative of $6t^{1/2}$ is $4t^{3/2}$."],
      ["$V(4) = 30 + 32 = 62 \\t{ liters}$", "The integral alone is only the water that was added."] ] },
    { t: "An area function", q: "$f(t) = 4 − t$ and $g(x) = \\I{0}{x} f(t) dt$. Where does $g$ have its maximum on $[0, 6]$, and what is $g(6)$?", s: [
      ["$g′(x) = f(x) = 4 − x$", "The graph of $f$ is the graph of the slope of $g$."],
      ["$g′ > 0 \\t{ before } 4,  g′ < 0 \\t{ after } 4$", "So the maximum is at $x = 4$, where $g(4) = \\f{1}{2} · 4 · 4 = 8$."],
      ["$g(6) = 8 − \\f{1}{2} · 2 · 2 = 6$", "The triangle below the axis counts as negative."] ] }
  ],
  mistakes: [
    ["$\\f{d}{dx} \\I{1}{x^3} sin t dt = sin(x^3)$", "$3x^2 sin(x^3)$", "The derivative of the top is missing."],
    ["$\\f{d}{dx} \\I{x}{3} sin t dt = sin x$", "$−sin x$", "The $x$ is at the bottom. Swapping the ends changes the sign."],
    ["$\\I{−1}{1} \\f{1}{x^2} dx = −2$", "The integral diverges", "$\\f{1}{x^2}$ isn’t continuous at $0$, so you can’t use the theorem across it. A positive function can’t have a negative area either."]
  ],
  exam: [
    "A graph of $f$ with $g(x) = \\I{a}{x} f(t) dt$ is a classic free-response question. Write $g′(x) = f(x)$ first. Then questions about increasing, maximum and concavity are about $f$ and its slope.",
    "On the calculator part, write the integral with its ends and $dx$ before you give a decimal.",
    "“Find $f(5)$ given $f(2) = 3$ and $f′$” always means $f(5) = 3 + \\I{2}{5} f′(x) dx$."
  ],
  practice: [
    { q: "$\\I{0}{2} (4x^3 + 1) dx =$", o: ["$33$", "$18$", "$17$", "$48$"], a: 1, e: "$F(x) = x^4 + x$, so $F(2) − F(0) = 18 − 0$." },
    { q: "$\\f{d}{dx} \\I{1}{3x} e^{t^2} dt =$", o: ["$e^{9x^2}$", "$6x e^{9x^2}$", "$3e^{9x^2} − e$", "$3e^{9x^2}$"], a: 3, e: "Put $3x$ in for $t$ to get $e^{9x^2}$, then multiply by $3$." },
    { q: "$f(1) = 2$ and $\\I{1}{5} f′(x) dx = 7$. Find $f(5)$.", o: ["$5$", "$7$", "$9$", "$14$"], a: 2, e: "$f(5) = f(1) + 7 = 9$." },
    { q: "$f$ is positive and decreasing, and $g(x) = \\I{0}{x} f(t) dt$. Then $g$ is", o: ["increasing and concave down", "increasing and concave up", "decreasing and concave down", "decreasing and concave up"], a: 0, e: "$g′ = f > 0$, so $g$ is increasing. $g′$ is decreasing, so $g$ is concave down." }
  ],
  related: ["riemann-sums", "u-substitution", "chain-rule"]
},
{
  id: "integration-by-parts", parent: "integrals", lesson: 5, unit: 6, bc: true, enOnly: true,
  name: ["Integration by parts", "Хэсэгчлэн интегралчлах"],
  line: "Trade a hard integral for an easier one.",
  hook: "How to choose u, and when to do it twice",
  title: "Integration by Parts: How to Choose u (AP Calculus BC)",
  desc: "Integration by parts for AP Calculus BC: how to choose u and dv, five worked examples including definite integrals and tables of values, common mistakes and practice.",
  lede: "Use integration by parts when the integral is a product and u-substitution doesn’t work, like $\\i x e^x dx$. One factor gets simpler when you take its derivative. The other one is easy to integrate.",
  rule: ["$\\i u dv = uv − \\i v du$", "This is the product rule in reverse: integrate $(uv)′ = u v′ + v u′$ and move one piece to the other side."],
  steps: [
    "Check u-substitution first. $\\i x e^{x^2} dx$ looks similar, but it only needs $u = x^2$.",
    "Choose $u$. Go down this list and take the first type you find: logarithm, inverse trig, powers of $x$, trig, exponential. Many people remember it as LIATE.",
    "Everything else, with $dx$, is $dv$. Find $du$ by differentiating and $v$ by integrating.",
    "Write $uv − \\i v du$. If the new integral is still a product, use parts again."
  ],
  table: { phone: "labels", h: "Choosing u", head: ["Integral", "$u$", "$dv$", "$v$"],
    rows: [
      ["$\\i x e^x dx$", "$x$", "$e^x dx$", "$e^x$"],
      ["$\\i x^2 ln x dx$", "$ln x$", "$x^2 dx$", "$\\f{x^3}{3}$"],
      ["$\\i x cos(2x) dx$", "$x$", "$cos(2x) dx$", "$\\f{1}{2} sin(2x)$"],
      ["$\\i ln x dx$", "$ln x$", "$dx$", "$x$"]
    ] },
  examples: [
    { t: "The basic pattern", q: "Find $\\i x e^x dx$.", s: [
      ["$u = x,  dv = e^x dx$", "Taking the derivative turns $x$ into $1$, and that is the goal."],
      ["$du = dx,  v = e^x$", "Write all four pieces before you use the formula."],
      ["$x e^x − \\i e^x dx$", "The new integral isn’t a product any more."],
      ["$= x e^x − e^x + C$", "Check: the derivative is $e^x + x e^x − e^x = x e^x$."] ] },
    { t: "A logarithm alone", q: "Find $\\i ln x dx$.", s: [
      ["$u = ln x,  dv = dx$", "It doesn’t look like a product, but you can use $dv = dx$."],
      ["$du = \\f{1}{x} dx,  v = x$", "The logarithm is gone after one derivative."],
      ["$x ln x − \\i x · \\f{1}{x} dx = x ln x − x + C$", "The $x$ cancels, so the last integral is just $\\i 1 dx$."] ] },
    { t: "Parts twice", q: "Find $\\i x^2 sin x dx$.", s: [
      ["$u = x^2,  dv = sin x dx  →  −x^2 cos x + \\i 2x cos x dx$", "$v = −cos x$, so the two minus signs make a plus."],
      ["$u = 2x,  dv = cos x dx  →  2x sin x − \\i 2 sin x dx$", "Still a product, so do it again. Keep the same kind of function as $u$."],
      ["$= −x^2 cos x + 2x sin x + 2 cos x + C$", "Each round lowers the power of $x$ by one."] ] },
    { t: "With limits", q: "Find $\\I{0}{1} x e^{2x} dx$.", s: [
      ["$u = x,  dv = e^{2x} dx,  v = \\f{1}{2} e^{2x}$", "Remember the $\\f{1}{2}$ when you integrate $e^{2x}$."],
      ["$[\\f{1}{2} x e^{2x}]_{0}^{1} − \\f{1}{2} \\I{0}{1} e^{2x} dx$", "The limits go on both parts."],
      ["$= \\f{e^2}{2} − \\f{e^2 − 1}{4} = \\f{e^2 + 1}{4}$", "That is about $2.1$, which is reasonable for a curve that climbs from $0$ to $7.4$."] ] },
    { t: "No formula for f", q: "$f(3) = 5$ and $\\I{0}{3} f(x) dx = 8$. Find $\\I{0}{3} x f′(x) dx$.", s: [
      ["$u = x,  dv = f′(x) dx,  v = f(x)$", "You know the integral of $f′$: it is $f$."],
      ["$[x f(x)]_{0}^{3} − \\I{0}{3} f(x) dx$", "At $x = 0$ the first part is $0$, so you don’t need $f(0)$."],
      ["$= 3 · 5 − 8 = 7$", "This type of question checks the method without any hard algebra."] ] }
  ],
  mistakes: [
    ["$\\i x e^x dx$ with $u = e^x$, $dv = x dx$", "$u = x$, $dv = e^x dx$", "The first choice gives $\\i \\f{x^2}{2} e^x dx$, which is harder than the one you started with."],
    ["$\\i x cos x dx = x sin x − cos x + C$", "$x sin x + cos x + C$", "$\\i sin x dx = −cos x$, and the formula subtracts it."],
    ["$\\I{0}{1} u dv = uv − \\I{0}{1} v du$", "$[uv]_{0}^{1} − \\I{0}{1} v du$", "The $uv$ part has to be evaluated at both limits too."]
  ],
  exam: [
    "It is a BC topic. AB students don’t need it.",
    "Questions with a table of values for $f$, $g$ and their derivatives are common. Write $uv − \\i v du$ first, then look for the values you need.",
    "The tabular method is a fast way to repeat parts when $u$ is a power of $x$. Show your $u$ and $dv$ columns so the work can be followed."
  ],
  practice: [
    { q: "$\\i x cos x dx =$", o: ["$x sin x + cos x + C$", "$x sin x − cos x + C$", "$\\f{x^2}{2} sin x + C$", "$−x sin x + cos x + C$"], a: 0, e: "$u = x$, $v = sin x$: $x sin x − \\i sin x dx = x sin x + cos x + C$." },
    { q: "What is the best $u$ for $\\i x^3 ln x dx$?", o: ["$x^3$", "$x^3 ln x$", "$ln x$", "$dx$"], a: 2, e: "The logarithm comes first. Its derivative $\\f{1}{x}$ cancels with a power of $x$." },
    { q: "$\\I{1}{e} ln x dx =$", o: ["$e$", "$e − 1$", "$0$", "$1$"], a: 3, e: "$[x ln x − x]_{1}^{e} = (e − e) − (0 − 1) = 1$." },
    { q: "$f(2) = 6$ and $\\I{0}{2} f(x) dx = 5$. Then $\\I{0}{2} x f′(x) dx =$", o: ["$1$", "$7$", "$12$", "$17$"], a: 1, e: "$[x f(x)]_{0}^{2} − 5 = 2 · 6 − 0 − 5 = 7$." }
  ],
  related: ["u-substitution", "fundamental-theorem-of-calculus", "taylor-series"]
},
{
  id: "taylor-series", parent: "series", lesson: 3, unit: 10, bc: true, enOnly: true,
  name: ["Taylor series", "Тейлорын цуваа"],
  line: "Match every derivative at one point.",
  hook: "The formula, the series to know, and error",
  title: "Taylor and Maclaurin Series, With Examples (AP Calculus BC)",
  desc: "Taylor and Maclaurin series for AP Calculus BC: the formula, the series to memorize, interval of convergence, Lagrange error bound, worked examples and practice.",
  lede: "A Taylor series rebuilds a function out of powers of $x − a$. It uses only the derivatives at one point, the center $a$. When the center is $0$, it is called a Maclaurin series.",
  rule: ["$f(x) = \\S{n=0}{∞} \\f{f^{(n)}(a)}{n!} (x − a)^n$", "The first terms are $f(a) + f′(a)(x − a) + \\f{f″(a)}{2!}(x − a)^2 + …$ Stop after the power $n$ and you have the Taylor polynomial of degree $n$."],
  steps: [
    "Look for a series you already know. Substituting, multiplying, differentiating or integrating it is much faster than finding derivatives.",
    "If there isn’t one, find $f(a)$, $f′(a)$, $f″(a)$ and so on.",
    "Divide the $n$th derivative by $n!$ and multiply by $(x − a)^n$.",
    "If you are asked where it converges, use the ratio test, then check both endpoints separately."
  ],
  table: { phone: "stack", h: "Maclaurin series to know", head: ["Function", "Series", "Works for"],
    rows: [
      ["$e^x$", "$1 + x + \\f{x^2}{2!} + \\f{x^3}{3!} + …$", "all $x$"],
      ["$sin x$", "$x − \\f{x^3}{3!} + \\f{x^5}{5!} − …$", "all $x$"],
      ["$cos x$", "$1 − \\f{x^2}{2!} + \\f{x^4}{4!} − …$", "all $x$"],
      ["$\\f{1}{1 − x}$", "$1 + x + x^2 + x^3 + …$", "$−1 < x < 1$"],
      ["$ln(1 + x)$", "$x − \\f{x^2}{2} + \\f{x^3}{3} − …$", "$−1 < x ≤ 1$"]
    ] },
  examples: [
    { t: "Build one from derivatives", q: "Find the degree-3 Taylor polynomial for $f(x) = ln x$ centered at $x = 1$.", s: [
      ["$f(1) = 0,  f′(1) = 1,  f″(1) = −1,  f‴(1) = 2$", "The derivatives are $\\f{1}{x}$, $−\\f{1}{x^2}$ and $\\f{2}{x^3}$."],
      ["$0 + 1(x − 1) + \\f{−1}{2!}(x − 1)^2 + \\f{2}{3!}(x − 1)^3$", "Divide by the factorial every time."],
      ["$P_3(x) = (x − 1) − \\f{(x − 1)^2}{2} + \\f{(x − 1)^3}{3}$", "Leave it in powers of $x − 1$. Don’t expand."] ] },
    { t: "Substitute into a known series", q: "Find the first four nonzero terms of the Maclaurin series for $e^{−x^2}$.", s: [
      ["$e^u = 1 + u + \\f{u^2}{2!} + \\f{u^3}{3!} + …$", "Start from the series you know."],
      ["$u = −x^2$", "Replace every $u$, with its minus sign."],
      ["$1 − x^2 + \\f{x^4}{2} − \\f{x^6}{6}$", "Doing this with derivatives would take a full page."] ] },
    { t: "Read a derivative back", q: "The degree-3 Maclaurin polynomial of $f$ is $2 − 3x + 5x^2 − 4x^3$. Find $f‴(0)$.", s: [
      ["$\\f{f‴(0)}{3!} = −4$", "The coefficient of $x^3$ is the third derivative divided by $3!$."],
      ["$f‴(0) = −4 · 6 = −24$", "In the same way, $f″(0) = 5 · 2 = 10$."] ] },
    { t: "Interval of convergence", q: "For which $x$ does $\\S{n=1}{∞} \\f{(x − 2)^n}{n · 3^n}$ converge?", s: [
      ["$\\L{n→∞} |\\f{a_{n+1}}{a_n}| = \\f{|x − 2|}{3} < 1$", "The ratio test gives $−1 < x < 5$. The radius is $3$."],
      ["$x = 5: \\S{n=1}{∞} \\f{1}{n} \\t{ diverges}$", "It’s the harmonic series, so $5$ is not included."],
      ["$x = −1: \\S{n=1}{∞} \\f{(−1)^n}{n} \\t{ converges}$", "By the alternating series test, so $−1$ is included."],
      ["$−1 ≤ x < 5$", "The endpoints always need their own check."] ] },
    { t: "Lagrange error bound", q: "$P_3(x)$ is the degree-3 Maclaurin polynomial of $f$, and $|f^{(4)}(x)| ≤ 6$ on $[0, 0.5]$. How far can $P_3(0.5)$ be from $f(0.5)$?", s: [
      ["$|f(x) − P_n(x)| ≤ \\f{M}{(n + 1)!} |x − a|^{n + 1}$", "It looks like the next term, with $M$, the biggest the next derivative can be."],
      ["$\\f{6}{4!} (0.5)^4$", "The polynomial has degree $3$, so use the fourth derivative and $4!$."],
      ["$= \\f{1}{4} · \\f{1}{16} = \\f{1}{64}$", "The estimate is off by at most about $0.016$."] ] }
  ],
  mistakes: [
    ["Coefficient of $x^3$ $= f‴(0)$", "$\\f{f‴(0)}{3!}$", "The factorial is easy to forget, both when you build a polynomial and when you read one."],
    ["$e^x = 1 + x + \\f{x^2}{2}$", "$e^x ≈ 1 + x + \\f{x^2}{2}$", "A polynomial is only close to the function. Writing $=$ is a false statement, and graders notice."],
    ["$\\f{1}{1 + x} = 1 + x + x^2 + …$", "$1 − x + x^2 − x^3 + …$", "Write it as $\\f{1}{1 − (−x)}$ and put $−x$ into the series."]
  ],
  exam: [
    "It is a BC topic, and series are a regular part of the BC free-response section.",
    "Know the series for $e^x$, $sin x$, $cos x$ and $\\f{1}{1 − x}$ by heart. You can get $ln(1 + x)$ by integrating $\\f{1}{1 + x}$.",
    "For an alternating series whose terms get smaller and go to $0$, the error is at most the first term you left out. Otherwise use the Lagrange bound."
  ],
  practice: [
    { q: "The coefficient of $x^3$ in the Maclaurin series for $sin(2x)$ is", o: ["$−\\f{1}{6}$", "$\\f{4}{3}$", "$−\\f{4}{3}$", "$−8$"], a: 2, e: "Put $2x$ into $−\\f{x^3}{3!}$: $−\\f{8x^3}{6} = −\\f{4}{3} x^3$." },
    { q: "$1 − \\f{π^2}{2!} + \\f{π^4}{4!} − \\f{π^6}{6!} + … =$", o: ["$−1$", "$0$", "$1$", "$e^{−π}$"], a: 0, e: "This is the series for $cos x$ at $x = π$, and $cos π = −1$." },
    { q: "$f(0) = 1$, $f′(0) = 2$ and $f″(0) = 6$. The degree-2 Maclaurin polynomial is", o: ["$1 + 2x + 6x^2$", "$1 + 2x + 3x^2$", "$1 + 2x + 12x^2$", "$1 + x + 3x^2$"], a: 1, e: "The last coefficient is $\\f{6}{2!} = 3$." },
    { q: "The radius of convergence of $\\S{n=1}{∞} \\f{n x^n}{4^n}$ is", o: ["$\\f{1}{4}$", "$1$", "$2$", "$4$"], a: 3, e: "The ratio goes to $\\f{|x|}{4}$, which is less than $1$ when $|x| < 4$." }
  ],
  related: ["convergence-tests", "integration-by-parts"]
},
{
  id: "continuity", parent: "limits", lesson: 4, unit: 1, enOnly: true,
  name: ["Continuity", "Тасралтгүй чанар"],
  line: "The limit and the value are the same.",
  hook: "Three checks, three types of breaks, and the IVT",
  title: "Continuity in Calculus: Three Checks, Types of Discontinuity",
  desc: "How to show a function is continuous in AP Calculus: the three checks, removable, jump and infinite discontinuities, finding k in piecewise functions, and the IVT.",
  lede: "A function is continuous at $x = a$ if the graph goes through that point with no hole, jump or break. In symbols, the limit at $a$ has to equal the value at $a$.",
  rule: ["$\\L{x→a} f(x) = f(a)$", "That one line holds three checks: $f(a)$ exists, the limit exists, and the two are equal."],
  steps: [
    "Find $f(a)$. If it doesn’t exist, $f$ is not continuous there.",
    "Find the limit from the left and the limit from the right. For a piecewise function, use the piece on each side.",
    "If the two sides don’t match, the limit doesn’t exist and $f$ is not continuous there.",
    "Compare the limit with $f(a)$. If they are equal, say so in a sentence: $f$ is continuous at $x = a$ because the limit equals the value."
  ],
  table: { phone: "stack", h: "Types of discontinuity", head: ["Type", "What happens", "Example"],
    rows: [
      ["Removable (a hole)", "The limit exists, but the value is missing or different", "$\\f{x^2 − 9}{x − 3}$ at $x = 3$"],
      ["Jump", "Both one-sided limits exist, but they are different", "$\\f{|x|}{x}$ at $x = 0$"],
      ["Infinite", "The function goes to $∞$ or $−∞$ on at least one side", "$\\f{1}{(x − 2)^2}$ at $x = 2$"]
    ] },
  examples: [
    { t: "Check a piecewise function", q: "$f(x) = x^2 + 1$ for $x < 2$ and $f(x) = 3x − 1$ for $x ≥ 2$. Is $f$ continuous at $x = 2$?", s: [
      ["$f(2) = 3(2) − 1 = 5$", "The second rule includes $x = 2$."],
      ["$\\L{x→2^{−}} (x^2 + 1) = 5,  \\L{x→2^{+}} (3x − 1) = 5$", "Use the first rule on the left and the second on the right."],
      ["$\\L{x→2} f(x) = 5 = f(2)$", "The limit equals the value, so $f$ is continuous at $x = 2$."] ] },
    { t: "Find k", q: "$f(x) = kx + 1$ for $x ≤ 3$ and $f(x) = x^2 − 2$ for $x > 3$. Which $k$ makes $f$ continuous?", s: [
      ["$3k + 1 = 3^2 − 2$", "The two pieces have to meet at $x = 3$, so set them equal there."],
      ["$3k = 6$", "Everything else is algebra."],
      ["$k = 2$", "Each piece is a polynomial, so $x = 3$ was the only place that could break."] ] },
    { t: "Name the discontinuities", q: "Find and classify the discontinuities of $f(x) = \\f{x^2 − x − 6}{x^2 − 9}$.", s: [
      ["$\\f{(x − 3)(x + 2)}{(x − 3)(x + 3)}$", "The bottom is $0$ at $x = 3$ and $x = −3$."],
      ["$x = 3: \\L{x→3} \\f{x + 2}{x + 3} = \\f{5}{6}$", "The factor cancels and the limit exists, so it’s a hole: removable."],
      ["$x = −3: \\f{−1}{0}$", "The factor stays and the top isn’t $0$, so it’s a vertical asymptote: infinite."] ] },
    { t: "Fill the hole", q: "$g(x) = \\f{sin(4x)}{x}$ for $x ≠ 0$ and $g(0) = c$. Which $c$ makes $g$ continuous?", s: [
      ["$\\L{x→0} \\f{sin(4x)}{x} = 4$", "Multiply top and bottom by $4$ and use $\\L{u→0} \\f{sin u}{u} = 1$."],
      ["$c = 4$", "The value has to be whatever the limit is."] ] },
    { t: "Use the IVT", q: "Show that $x^3 + x − 1 = 0$ has a solution between $0$ and $1$.", s: [
      ["$f(x) = x^3 + x − 1 \\t{ is continuous}$", "It’s a polynomial. Say this first, because the theorem needs it."],
      ["$f(0) = −1,  f(1) = 1$", "$0$ is between these two values."],
      ["$f(c) = 0 \\t{ for some } c \\t{ in } (0, 1)$", "By the Intermediate Value Theorem. It tells you a solution exists, not where it is."] ] }
  ],
  mistakes: [
    ["“$f(2)$ exists, so $f$ is continuous at $2$”", "Compare it with the limit", "The value could be a single dot above or below the rest of the graph."],
    ["“The left and right limits match, so $f$ is continuous”", "The limit also has to equal $f(a)$", "Matching limits only show that the limit exists. There can still be a hole."],
    ["“$f$ is continuous, so it has a derivative”", "It works the other way round", "$|x|$ is continuous at $0$ but has a corner there, so no derivative."]
  ],
  exam: [
    "When a question says “justify”, write the one-sided limits, the value, and a sentence that they are equal. A picture isn’t enough.",
    "Before you use the IVT, state that the function is continuous on the closed interval. If a function has a derivative, that is enough of a reason.",
    "A table question that asks if $f(c) = 5$ must happen for some $c$ is usually an IVT question."
  ],
  practice: [
    { q: "$f(x) = \\f{x^2 − 4}{x − 2}$ for $x ≠ 2$ and $f(2) = k$. Which $k$ makes $f$ continuous?", o: ["$0$", "$2$", "$4$", "No value works"], a: 2, e: "The fraction simplifies to $x + 2$, and its limit at $2$ is $4$." },
    { q: "What does $f(x) = \\f{x − 1}{x^2 − 1}$ have at $x = 1$?", o: ["A jump discontinuity", "A removable discontinuity", "An infinite discontinuity", "No discontinuity"], a: 1, e: "The factor $x − 1$ cancels and the limit is $\\f{1}{2}$, but $f(1)$ doesn’t exist." },
    { q: "$f$ is continuous on $[1, 4]$, $f(1) = −2$ and $f(4) = 5$. What must be true?", o: ["$f(c) = 3$ for some $c$ in $(1, 4)$", "$f′(c) = 0$ for some $c$ in $(1, 4)$", "$f$ is increasing on $[1, 4]$", "$f(2.5) = 1.5$"], a: 0, e: "$3$ is between $−2$ and $5$, so the Intermediate Value Theorem applies." },
    { q: "$f(x) = x^2 + a$ for $x < 1$ and $f(x) = 5 − ax$ for $x ≥ 1$. If $f$ is continuous, $a =$", o: ["$1$", "$−2$", "$3$", "$2$"], a: 3, e: "At $x = 1$ the pieces meet: $1 + a = 5 − a$, so $a = 2$." }
  ],
  related: ["lhopitals-rule", "implicit-differentiation"]
}
];
