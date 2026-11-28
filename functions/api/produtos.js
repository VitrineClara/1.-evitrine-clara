export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB.prepare(
      "SELECT * FROM produtos WHERE ativo = 1 ORDER BY id DESC"
    ).all();
    return Response.json(results);
  } catch (e) {
    return Response.json({ erro: e.message }, { status: 500 });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const senhaCorreta = env.ADMIN_SENHA || "vitrine2026";
    if (body.senha !== senhaCorreta) {
      return Response.json({ erro: "Senha do curador incorreta." }, { status: 401 });
    }

    const slug = body.nome
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString().slice(-4);

    await env.DB.prepare(
      `INSERT INTO produtos (slug, nome, subtitulo_persuasivo, descricao_beneficios, preco_original, preco_promocional, link_afiliado, loja_origem, imagem_url, categoria)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      slug,
      body.nome,
      body.subtitulo_persuasivo,
      body.descricao_beneficios,
      body.preco_original,
      body.preco_promocional,
      body.link_afiliado,
      body.loja_origem,
      body.imagem_url,
      body.categoria
    ).run();

    return Response.json({ sucesso: true });
  } catch (e) {
    return Response.json({ erro: e.message }, { status: 500 });
  }
}
