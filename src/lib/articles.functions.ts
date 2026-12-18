    const { data: article, error: readError } = await context.supabase
      .from("articles").select("cover_image_path, article_images(image_path)").eq("id", data.id).single();
    if (readError) throw new Error("L’article est introuvable");
    const { error } = await context.supabase.from("articles").delete().eq("id", data.id);
    if (error) throw new Error("L’article n’a pas pu être supprimé");
    const paths = [
      article.cover_image_path,
      ...article.article_images.map((image) => image.image_path),
    ].filter((path): path is string => path !== null);
    if (paths.length > 0) await context.supabase.storage.from("reportages").remove(paths);
    const { data: article, error: readError } = await context.supabase.from("articles")
      .select("cover_image_path, article_images(image_path)").eq("id", data.id).single();
    if (readError || !article) throw new Error("L’article est introuvable");
    const { error } = await context.supabase.from("articles").delete().eq("id", data.id);
    if (error) throw new Error("L’article n’a pas pu être supprimé");
    const paths = [article.cover_image_path, ...article.article_images.map((image) => image.image_path)]
      .filter((path): path is string => Boolean(path));
    await deleteReportageObjects(paths);
    return { ok: true };
  });
