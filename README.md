# CodeAtlas

**Muhammad Taha** · Local code intelligence

CodeAtlas helps developers explore an unfamiliar repository by searching natural language, navigating original file locations and finding symbol references. Open a local source folder or try the included synthetic payment-service sample.

## Workflow

1. Open a source folder. Supported source and documentation files are split into bounded chunks with file and line metadata.
2. Use BM25 search immediately, or enable semantic search to download the free quantized MiniLM model.
3. Search by behavior, inspect the original source and look up references.
4. Click a matching reference to jump to its source line.

## Implementation

```mermaid
flowchart LR
  A[Local files] --> B[Source chunker]
  B --> C[BM25]
  B --> D[MiniLM worker]
  C --> E[Rank fusion]
  D --> E
  E --> F[Source navigator]
  B --> G[Symbol references]
```

The browser executes all indexing and inference. No source files are sent to a server. The model is downloaded from public CDNs. CodeAtlas supports up to 100 source files and 1,000 chunks. The reference matching is lexical and declaration discovery is heuristic; language-specific AST or compiler analysis is a future enhancement. Each source result identifies its original file and line range.

## Local setup

```sh
npm test
python -m http.server 8000
```

Open http://localhost:8000. Tests cover chunk boundaries, reference line locations, folder filtering, lexical and fused ranking. The demo uses a synthetic example repository.

Model: https://huggingface.co/Xenova/all-MiniLM-L6-v2 (Apache-2.0 upstream MiniLM).

## Live application

https://codeatlas-tau-nine.vercel.app/

Chrome production test: quantized MiniLM indexed the five-file sample (12 chunks), retrieved retry_transient first for a natural-language query, verified symbol references, imported a separate two-file folder and found the inventory function. Desktop and 390px viewport passed.

## Engineering case study

[Muhammad Taha’s project case study](https://tahagillani.me/projects/codeatlas) presents the architecture, verified results and scope of this project.
